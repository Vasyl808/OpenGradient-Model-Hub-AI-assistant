import type { FC } from 'react';
import type { OGModel } from '../types/model';

interface ModelCardProps {
  model: OGModel;
  isSelected?: boolean;
  onSelect: (model: OGModel) => void;
  variant?: 'primary' | 'candidate';
}

const taskColors: Record<string, string> = {
  'text-classification': '#06EFC5',
  'image-classification': '#FF6B35',
  'object-detection': '#A78BFA',
  'regression': '#34D399',
  'generation': '#F59E0B',
  'embedding': '#60A5FA',
  'segmentation': '#F472B6',
  'detection': '#A78BFA',
};

const ModelCard: FC<ModelCardProps> = ({ model, isSelected = false, onSelect, variant = 'primary' }) => {
  const taskColor = taskColors[model.taskName?.toLowerCase()] ?? '#94A3B8';

  return (
    <button
      className={`model-card ${variant} ${isSelected ? 'selected' : ''}`}
      onClick={() => onSelect(model)}
      aria-pressed={isSelected}
    >
      <div className="card-top">
        <div className="card-identity">
          <span className="card-author">{model.author}</span>
          <span className="card-sep">/</span>
          <span className="card-name">{model.name}</span>
        </div>

        {model.taskName && (
          <span
            className="card-task-badge"
            style={{ '--task-color': taskColor } as React.CSSProperties}
          >
            {model.taskName}
          </span>
        )}
      </div>

      {model.description && (
        <p className="card-desc">{model.description.slice(0, 140)}{model.description.length > 140 ? '…' : ''}</p>
      )}

      <div className="card-footer">
        <div className="card-tags">
          {model.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="card-tag">{tag}</span>
          ))}
        </div>

        <div className="card-stats">
          {model.likeCount > 0 && (
            <span className="card-stat" title="Likes">
              <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
                <path d="M8 14.25l-.345.666a.75.75 0 00.69 0L8 14.25zm0 0l.345.666C11.85 12.845 14.75 9.9 14.75 6.75a4.75 4.75 0 00-4.75-4.75A4.75 4.75 0 008 3.14a4.75 4.75 0 00-1.25-.14A4.75 4.75 0 002 7.75c0 3.15 2.9 6.095 6.005 8.166z"/>
              </svg>
              {model.likeCount.toLocaleString()}
            </span>
          )}
          {model.downloadCount > 0 && (
            <span className="card-stat" title="Downloads">
              <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
                <path d="M2.75 14a.75.75 0 000 1.5h10.5a.75.75 0 000-1.5H2.75zm4.5-9.25a.75.75 0 011.5 0v5.69l1.72-1.72a.75.75 0 111.06 1.06l-3 3a.75.75 0 01-1.06 0l-3-3a.75.75 0 111.06-1.06l1.72 1.72V4.75z"/>
              </svg>
              {model.downloadCount.toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </button>
  );
};

export default ModelCard;
