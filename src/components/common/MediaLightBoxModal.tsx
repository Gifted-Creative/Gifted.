import React from 'react';
import { X, Download, FileText, ExternalLink } from 'lucide-react';
import { MessageAttachment } from '../../types';

interface MediaLightBoxModalProps {
  attachment: MessageAttachment | null;
  onClose: () => void;
}

export const MediaLightBoxModal: React.FC<MediaLightBoxModalProps> = ({ attachment, onClose }) => {
  if (!attachment) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div 
        className="bg-slate-900 border border-slate-800 rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-200 text-xs font-bold truncate pr-4">
            <FileText className="w-4 h-4 text-blue-400 shrink-0" />
            <span className="truncate">{attachment.name}</span>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={attachment.url}
              download={attachment.name}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </a>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Viewer */}
        <div className="p-6 flex items-center justify-center bg-slate-950 min-h-[300px] max-h-[70vh] overflow-auto">
          {attachment.type === 'image' && (
            <img 
              src={attachment.url} 
              alt={attachment.name} 
              className="max-h-[60vh] max-w-full object-contain rounded-xl"
            />
          )}

          {attachment.type === 'video' && (
            <video 
              src={attachment.url} 
              controls 
              autoPlay 
              playsInline 
              className="max-h-[60vh] max-w-full rounded-xl"
            />
          )}

          {attachment.type === 'audio' && (
            <audio 
              src={attachment.url} 
              controls 
              autoPlay 
              className="w-full max-w-md"
            />
          )}

          {attachment.type === 'file' && (
            <div className="text-center p-8 space-y-4">
              <div className="w-16 h-16 bg-blue-600/20 text-blue-400 rounded-2xl flex items-center justify-center mx-auto">
                <FileText className="w-8 h-8" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">{attachment.name}</h4>
                <p className="text-xs text-slate-400 mt-1">{attachment.size || 'Document Attachment'}</p>
              </div>
              <a
                href={attachment.url}
                download={attachment.name}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-lg"
              >
                <Download className="w-4 h-4" />
                <span>Save File to Device</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
