import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../../config/database.js';

// Types
export type PhotoStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface PhotoMetadata {
  width?: number;
  height?: number;
  format?: string;
  space?: string;
  channels?: number;
  hasAlpha?: boolean;
  processingTime?: number;
  tags?: string[];
  classification?: {
    category: string;
    confidence: number;
    tags: string[];
    classifiedAt: string;
  };
}

// Attributes
export interface PhotoAttributes {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  originalUrl: string;
  optimizedUrl?: string;
  thumbnailUrl?: string;
  size: number;
  width?: number;
  height?: number;
  status: PhotoStatus;
  uploadedBy: string;
  metadata?: PhotoMetadata;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface PhotoCreationAttributes extends Optional<PhotoAttributes, 'id' | 'optimizedUrl' | 'thumbnailUrl' | 'status' | 'metadata' | 'width' | 'height' | 'createdAt' | 'updatedAt'> {}

// DTOs
export interface CreatePhotoDTO {
  filename: string;
  originalName?: string;
  mimeType?: string;
  originalUrl: string;
  optimizedUrl?: string;
  thumbnailUrl?: string;
  size?: number;
  width?: number;
  height?: number;
  uploadedBy?: string;
  userId?: string; // Alias for uploadedBy
  metadata?: PhotoMetadata;
}

export interface UpdatePhotoDTO {
  optimizedUrl?: string;
  thumbnailUrl?: string;
  status?: PhotoStatus;
  metadata?: PhotoMetadata;
}

export interface PhotoListResponse {
  photos: Photo[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

class Photo extends Model<PhotoAttributes, PhotoCreationAttributes> implements PhotoAttributes {
  declare id: string;
  declare filename: string;
  declare originalName: string;
  declare mimeType: string;
  declare originalUrl: string;
  declare optimizedUrl?: string;
  declare thumbnailUrl?: string;
  declare size: number;
  declare width?: number;
  declare height?: number;
  declare status: PhotoStatus;
  declare uploadedBy: string;
  declare metadata?: PhotoMetadata;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Photo.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    filename: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    originalName: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: 'original_name',
    },
    mimeType: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: 'mime_type',
    },
    originalUrl: {
      type: DataTypes.TEXT,
      allowNull: false,
      field: 'original_url',
    },
    optimizedUrl: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'optimized_url',
    },
    thumbnailUrl: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'thumbnail_url',
    },
    size: {
      type: DataTypes.BIGINT,
      allowNull: false,
      defaultValue: 0,
    },
    width: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    height: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('pending', 'processing', 'completed', 'failed'),
      allowNull: false,
      defaultValue: 'pending',
    },
    uploadedBy: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'uploaded_by',
      references: {
        model: 'users',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    metadata: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: {},
    },
  },
  {
    sequelize,
    tableName: 'photos',
    modelName: 'Photo',
    indexes: [
      { fields: ['uploaded_by'] },
      { fields: ['status'] },
      { fields: ['created_at'] },
    ],
  }
);

export { Photo };

