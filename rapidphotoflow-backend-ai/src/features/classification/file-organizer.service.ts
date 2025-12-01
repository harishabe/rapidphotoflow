import fs from 'fs/promises';
import path from 'path';
import { Photo } from '../photos/model/photo.model.js';
import { Classification, EventCategory } from './classification.model.js';
import { Op } from 'sequelize';

const UPLOAD_BASE_PATH = process.env.UPLOAD_PATH || 'uploads';

export interface OrganizeResult {
    photoId: string;
    filename: string;
    category: string;
    oldPath: string;
    newPath: string;
    success: boolean;
    error?: string;
}

export interface OrganizeStats {
    total: number;
    organized: number;
    failed: number;
    skipped: number;
    byCategory: Record<EventCategory, number>;
}

class FileOrganizerService {
    /**
     * Organize a single photo into its category folder
     */
    async organizePhoto(photoId: string): Promise<OrganizeResult> {
        try {
            // Get photo with classification
            const photo = await Photo.findByPk(photoId, {
                include: [{
                    model: Classification,
                    as: 'classification',
                    where: { status: 'completed' },
                    required: true,
                }],
            });

            if (!photo) {
                throw new Error('Photo not found or not classified');
            }

            const classification = (photo as any).classification;
            if (!classification || !classification.category) {
                throw new Error('Photo has no valid classification');
            }

            const category = classification.category;
            const userId = photo.uploadedBy;

            // Build paths
            const userUploadPath = path.join(UPLOAD_BASE_PATH, 'users', userId);
            const categoryPath = path.join(userUploadPath, category);

            // Create category folder if it doesn't exist
            await fs.mkdir(categoryPath, { recursive: true });

            // Get current file path from originalUrl
            const currentRelativePath = photo.originalUrl.replace(/^\//, '');
            const currentAbsolutePath = path.resolve(currentRelativePath);

            // Check if file exists
            const fileExists = await fs.access(currentAbsolutePath).then(() => true).catch(() => false);
            if (!fileExists) {
                throw new Error(`File not found at ${currentAbsolutePath}`);
            }

            // Build new path
            const filename = path.basename(currentAbsolutePath);
            const newAbsolutePath = path.join(categoryPath, filename);

            // Check if already in correct location
            if (currentAbsolutePath === newAbsolutePath) {
                return {
                    photoId,
                    filename,
                    category,
                    oldPath: currentAbsolutePath,
                    newPath: newAbsolutePath,
                    success: true,
                    error: 'Already in correct location',
                };
            }

            // Move the file
            await fs.rename(currentAbsolutePath, newAbsolutePath);

            // Update photo URLs in database
            const newRelativePath = path.relative(process.cwd(), newAbsolutePath).replace(/\\/g, '/');
            await photo.update({
                originalUrl: `/${newRelativePath}`,
            });

            console.log(`✅ Organized ${filename} into ${category}/`);

            return {
                photoId,
                filename,
                category,
                oldPath: currentAbsolutePath,
                newPath: newAbsolutePath,
                success: true,
            };

        } catch (error: any) {
            console.error(`❌ Failed to organize photo ${photoId}:`, error.message);
            return {
                photoId,
                filename: '',
                category: '',
                oldPath: '',
                newPath: '',
                success: false,
                error: error.message,
            };
        }
    }

    /**
     * Organize all classified photos for a user
     */
    async organizeUserPhotos(userId: string): Promise<OrganizeStats> {
        const stats: OrganizeStats = {
            total: 0,
            organized: 0,
            failed: 0,
            skipped: 0,
            byCategory: {} as Record<EventCategory, number>,
        };

        try {
            // Get all classified photos for user
            const photos = await Photo.findAll({
                where: {
                    uploadedBy: userId,
                    status: 'completed',
                },
                include: [{
                    model: Classification,
                    as: 'classification',
                    where: { status: 'completed' },
                    required: true,
                }],
            });

            stats.total = photos.length;

            if (photos.length === 0) {
                console.log(`ℹ️  No classified photos found for user ${userId}`);
                return stats;
            }

            console.log(`📦 Organizing ${photos.length} photos for user ${userId}...`);

            // Process each photo
            for (const photo of photos) {
                const result = await this.organizePhoto(photo.id);

                if (result.success) {
                    if (result.error === 'Already in correct location') {
                        stats.skipped++;
                    } else {
                        stats.organized++;
                        const category = result.category as EventCategory;
                        stats.byCategory[category] = (stats.byCategory[category] || 0) + 1;
                    }
                } else {
                    stats.failed++;
                }

                // Small delay to avoid overwhelming the filesystem
                await new Promise(resolve => setTimeout(resolve, 10));
            }

            console.log(`\n📊 Organization complete:`);
            console.log(`   Total: ${stats.total}`);
            console.log(`   Organized: ${stats.organized}`);
            console.log(`   Skipped: ${stats.skipped}`);
            console.log(`   Failed: ${stats.failed}`);

            return stats;

        } catch (error: any) {
            console.error('Error organizing user photos:', error);
            throw error;
        }
    }

    /**
     * Organize photos by specific category
     */
    async organizeByCategory(userId: string, category: EventCategory): Promise<OrganizeStats> {
        const stats: OrganizeStats = {
            total: 0,
            organized: 0,
            failed: 0,
            skipped: 0,
            byCategory: {} as Record<EventCategory, number>,
        };

        try {
            // Get photos with specific category
            const photos = await Photo.findAll({
                where: {
                    uploadedBy: userId,
                    status: 'completed',
                },
                include: [{
                    model: Classification,
                    as: 'classification',
                    where: {
                        status: 'completed',
                        category,
                    },
                    required: true,
                }],
            });

            stats.total = photos.length;

            if (photos.length === 0) {
                console.log(`ℹ️  No photos found in category ${category} for user ${userId}`);
                return stats;
            }

            console.log(`📦 Organizing ${photos.length} ${category} photos...`);

            for (const photo of photos) {
                const result = await this.organizePhoto(photo.id);

                if (result.success) {
                    if (result.error === 'Already in correct location') {
                        stats.skipped++;
                    } else {
                        stats.organized++;
                        stats.byCategory[category] = (stats.byCategory[category] || 0) + 1;
                    }
                } else {
                    stats.failed++;
                }

                await new Promise(resolve => setTimeout(resolve, 10));
            }

            return stats;

        } catch (error: any) {
            console.error(`Error organizing ${category} photos:`, error);
            throw error;
        }
    }

    /**
     * Organize specific photos by IDs
     */
    async organizePhotos(photoIds: string[]): Promise<{
        results: OrganizeResult[];
        stats: OrganizeStats;
    }> {
        const results: OrganizeResult[] = [];
        const stats: OrganizeStats = {
            total: photoIds.length,
            organized: 0,
            failed: 0,
            skipped: 0,
            byCategory: {} as Record<EventCategory, number>,
        };

        for (const photoId of photoIds) {
            const result = await this.organizePhoto(photoId);
            results.push(result);

            if (result.success) {
                if (result.error === 'Already in correct location') {
                    stats.skipped++;
                } else {
                    stats.organized++;
                    const category = result.category as EventCategory;
                    stats.byCategory[category] = (stats.byCategory[category] || 0) + 1;
                }
            } else {
                stats.failed++;
            }

            await new Promise(resolve => setTimeout(resolve, 10));
        }

        return { results, stats };
    }

    /**
     * Get folder structure for a user
     */
    async getUserFolderStructure(userId: string): Promise<{
        categories: Array<{
            category: string;
            count: number;
            path: string;
        }>;
        unorganized: number;
    }> {
        try {
            const userUploadPath = path.join(UPLOAD_BASE_PATH, 'users', userId);

            // Get all classified photos
            const classifications = await Classification.findAll({
                where: { status: 'completed' },
                include: [{
                    model: Photo,
                    as: 'photo',
                    where: { uploadedBy: userId },
                    required: true,
                }],
            });

            // Count by category
            const categoryCounts: Record<string, number> = {};
            for (const classification of classifications) {
                const category = classification.category;
                categoryCounts[category] = (categoryCounts[category] || 0) + 1;
            }

            // Build category info
            const categories = Object.entries(categoryCounts).map(([category, count]) => ({
                category,
                count,
                path: path.join(userUploadPath, category),
            }));

            // Count unorganized (photos without classification)
            const totalPhotos = await Photo.count({
                where: {
                    uploadedBy: userId,
                    status: 'completed',
                },
            });

            const classifiedCount = classifications.length;
            const unorganized = totalPhotos - classifiedCount;

            return {
                categories,
                unorganized,
            };

        } catch (error: any) {
            console.error('Error getting folder structure:', error);
            throw error;
        }
    }
}

export const fileOrganizerService = new FileOrganizerService();
