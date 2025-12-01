import { useState } from 'react';
import { Button } from '@/lib/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/lib/ui/card';
import { Progress } from '@/lib/ui/progress';
import { Badge } from '@/lib/ui/badge';
import {
    Sparkles,
    FolderTree,
    CheckCircle2,
    AlertCircle,
    Loader2,
    Image as ImageIcon,
    FolderOpen
} from 'lucide-react';
import {
    classifyAll,
    organizeAll,
    classifyAndOrganize,
    getClassificationStats,
    getFolderStructure,
    type ClassificationStats,
    type FolderStructure
} from '../api/classification-api';
import { useToast } from '@/lib/ui/use-toast';

export function ClassificationPanel() {
    const [isClassifying, setIsClassifying] = useState(false);
    const [isOrganizing, setIsOrganizing] = useState(false);
    const [isClassifyingAndOrganizing, setIsClassifyingAndOrganizing] = useState(false);
    const [stats, setStats] = useState<ClassificationStats | null>(null);
    const [folderStructure, setFolderStructure] = useState<FolderStructure | null>(null);
    const { toast } = useToast();

    const loadStats = async () => {
        try {
            const [classificationStats, folders] = await Promise.all([
                getClassificationStats(),
                getFolderStructure()
            ]);
            setStats(classificationStats);
            setFolderStructure(folders);
        } catch (error: any) {
            console.error('Failed to load stats:', error);
        }
    };

    const handleClassifyAll = async () => {
        setIsClassifying(true);
        try {
            const result = await classifyAll();
            toast({
                title: 'Classification Started',
                description: `Queued ${result.queued} photos for classification. ${result.alreadyClassified} already classified.`,
            });

            // Reload stats after a delay
            setTimeout(loadStats, 3000);
        } catch (error: any) {
            toast({
                title: 'Classification Failed',
                description: error.message || 'Failed to classify photos',
                variant: 'destructive',
            });
        } finally {
            setIsClassifying(false);
        }
    };

    const handleOrganizeAll = async () => {
        setIsOrganizing(true);
        try {
            const result = await organizeAll();
            toast({
                title: 'Organization Complete',
                description: `Organized ${result.organized} photos into ${Object.keys(result.byCategory).length} categories. Skipped: ${result.skipped}, Failed: ${result.failed}`,
            });

            loadStats();
        } catch (error: any) {
            toast({
                title: 'Organization Failed',
                description: error.message || 'Failed to organize photos',
                variant: 'destructive',
            });
        } finally {
            setIsOrganizing(false);
        }
    };

    const handleClassifyAndOrganize = async () => {
        setIsClassifyingAndOrganizing(true);
        try {
            const result = await classifyAndOrganize();
            toast({
                title: 'Success!',
                description: `Classified and organized ${result.organization.organized} photos into folders.`,
            });

            loadStats();
        } catch (error: any) {
            toast({
                title: 'Operation Failed',
                description: error.message || 'Failed to classify and organize photos',
                variant: 'destructive',
            });
        } finally {
            setIsClassifyingAndOrganizing(false);
        }
    };

    // Load stats on mount
    useState(() => {
        loadStats();
    });

    const completionPercentage = stats ? Math.round((stats.completed / stats.total) * 100) : 0;

    return (
        <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Sparkles className="h-5 w-5" />
                        AI Classification & Organization
                    </CardTitle>
                    <CardDescription>
                        Automatically classify your photos and organize them into category folders
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Button
                            onClick={handleClassifyAll}
                            disabled={isClassifying}
                            className="w-full"
                            variant="outline"
                        >
                            {isClassifying ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Classifying...
                                </>
                            ) : (
                                <>
                                    <Sparkles className="mr-2 h-4 w-4" />
                                    Classify All Photos
                                </>
                            )}
                        </Button>

                        <Button
                            onClick={handleOrganizeAll}
                            disabled={isOrganizing}
                            className="w-full"
                            variant="outline"
                        >
                            {isOrganizing ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Organizing...
                                </>
                            ) : (
                                <>
                                    <FolderTree className="mr-2 h-4 w-4" />
                                    Organize Into Folders
                                </>
                            )}
                        </Button>

                        <Button
                            onClick={handleClassifyAndOrganize}
                            disabled={isClassifyingAndOrganizing}
                            className="w-full"
                        >
                            {isClassifyingAndOrganizing ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Processing...
                                </>
                            ) : (
                                <>
                                    <CheckCircle2 className="mr-2 h-4 w-4" />
                                    Classify & Organize
                                </>
                            )}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Statistics */}
            {stats && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <ImageIcon className="h-5 w-5" />
                            Classification Status
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                                <span>Progress</span>
                                <span className="font-medium">{completionPercentage}%</span>
                            </div>
                            <Progress value={completionPercentage} className="h-2" />
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="space-y-1">
                                <p className="text-sm text-muted-foreground">Total</p>
                                <p className="text-2xl font-bold">{stats.total}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-sm text-muted-foreground">Completed</p>
                                <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-sm text-muted-foreground">Pending</p>
                                <p className="text-2xl font-bold text-yellow-600">{stats.pending + stats.processing}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-sm text-muted-foreground">Failed</p>
                                <p className="text-2xl font-bold text-red-600">{stats.failed}</p>
                            </div>
                        </div>

                        {Object.keys(stats.byCategory).length > 0 && (
                            <div className="space-y-2">
                                <p className="text-sm font-medium">Categories</p>
                                <div className="flex flex-wrap gap-2">
                                    {Object.entries(stats.byCategory).map(([category, count]) => (
                                        <Badge key={category} variant="secondary">
                                            {category}: {count}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            )}

            {/* Folder Structure */}
            {folderStructure && folderStructure.categories.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <FolderOpen className="h-5 w-5" />
                            Organized Folders
                        </CardTitle>
                        <CardDescription>
                            Photos organized into category folders
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            {folderStructure.categories.map((cat) => (
                                <div key={cat.category} className="flex items-center justify-between p-3 border rounded-lg">
                                    <div className="flex items-center gap-3">
                                        <FolderTree className="h-4 w-4 text-muted-foreground" />
                                        <div>
                                            <p className="font-medium capitalize">{cat.category}</p>
                                            <p className="text-sm text-muted-foreground">{cat.path}</p>
                                        </div>
                                    </div>
                                    <Badge>{cat.count} photos</Badge>
                                </div>
                            ))}

                            {folderStructure.unorganized > 0 && (
                                <div className="flex items-center justify-between p-3 border border-yellow-200 bg-yellow-50 rounded-lg">
                                    <div className="flex items-center gap-3">
                                        <AlertCircle className="h-4 w-4 text-yellow-600" />
                                        <p className="font-medium">Unorganized Photos</p>
                                    </div>
                                    <Badge variant="outline">{folderStructure.unorganized} photos</Badge>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
