import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database.js';

// Event categories for classification
export const EVENT_CATEGORIES = [
  'birthday',
  'wedding',
  'vacation',
  'party',
  'office_event',
  'travel',
  'family',
  'sports',
  'concert',
  'graduation',
  'holiday',
  'outdoor',
  'food',
  'portrait',
  'landscape',
  'other',
] as const;

export type EventCategory = typeof EVENT_CATEGORIES[number];

export type ClassificationStatus = 'pending' | 'processing' | 'completed' | 'failed';

// Classification result from AI
export interface ClassificationResult {
  category: EventCategory;
  confidence: number; // 0-1
  tags: string[];
  description?: string;
  objects?: string[];
  colors?: string[];
  mood?: string;
  rawResponse?: string;
}

// Attributes
export interface ClassificationAttributes {
  id: string;
  photoId: string;
  status: ClassificationStatus;
  category?: EventCategory;
  confidence?: number;
  tags?: string[];
  description?: string;
  objects?: string[];
  colors?: string[];
  mood?: string;
  aiModel: string;
  processingTimeMs?: number;
  retryCount: number;
  error?: string;
  rawResponse?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ClassificationCreationAttributes extends Optional<
  ClassificationAttributes, 
  'id' | 'status' | 'category' | 'confidence' | 'tags' | 'description' | 'objects' | 'colors' | 'mood' | 'processingTimeMs' | 'retryCount' | 'error' | 'rawResponse' | 'createdAt' | 'updatedAt'
> {}

class Classification extends Model<ClassificationAttributes, ClassificationCreationAttributes> implements ClassificationAttributes {
  declare id: string;
  declare photoId: string;
  declare status: ClassificationStatus;
  declare category?: EventCategory;
  declare confidence?: number;
  declare tags?: string[];
  declare description?: string;
  declare objects?: string[];
  declare colors?: string[];
  declare mood?: string;
  declare aiModel: string;
  declare processingTimeMs?: number;
  declare retryCount: number;
  declare error?: string;
  declare rawResponse?: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Classification.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    photoId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'photo_id',
      references: {
        model: 'photos',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    status: {
      type: DataTypes.ENUM('pending', 'processing', 'completed', 'failed'),
      allowNull: false,
      defaultValue: 'pending',
    },
    category: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    confidence: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    tags: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: [],
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    objects: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: [],
    },
    colors: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: [],
    },
    mood: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    aiModel: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: 'ai_model',
      defaultValue: 'gpt-4o',
    },
    processingTimeMs: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'processing_time_ms',
    },
    retryCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'retry_count',
    },
    error: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    rawResponse: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'raw_response',
    },
  },
  {
    sequelize,
    tableName: 'classifications',
    modelName: 'Classification',
    indexes: [
      { fields: ['photo_id'] },
      { fields: ['status'] },
      { fields: ['category'] },
      { fields: ['created_at'] },
    ],
  }
);

export { Classification };
