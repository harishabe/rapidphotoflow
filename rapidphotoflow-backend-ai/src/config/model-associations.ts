import { Photo } from '../features/photos/model/photo.model.js';
import { Classification } from '../features/classification/classification.model.js';

/**
 * Initialize model associations
 * This sets up the relationships between models for proper querying
 */
export function initializeModelAssociations() {
  // Photo has one Classification
  Photo.hasOne(Classification, {
    foreignKey: 'photoId',
    as: 'classification',
    onDelete: 'CASCADE',
  });

  // Classification belongs to Photo
  Classification.belongsTo(Photo, {
    foreignKey: 'photoId',
    as: 'photo',
    onDelete: 'CASCADE',
  });

  console.log('✅ Model associations initialized');
}
