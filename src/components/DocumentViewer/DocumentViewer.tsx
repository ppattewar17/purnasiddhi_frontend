import React from 'react';
import { FileText, Download } from 'lucide-react';
import { plotServicesService } from '../../services/plotServicesService';
import { useAuth } from '../../contexts/AuthContext';
import './DocumentViewer.css';

interface UploadedDocument {
    filename: string;
    originalName: string;
    path: string;
    size: number;
    mimetype: string;
    uploadedAt: string;
    uploadedBy: string;
}

interface DocumentViewerProps {
    caseId: string;
    documents: UploadedDocument[];
}

const DocumentViewer: React.FC<DocumentViewerProps> = ({ caseId, documents }) => {
    const { token } = useAuth();

    const handleDownload = async (filename: string, originalName: string) => {
        if (!token) return;

        try {
            const blob = await plotServicesService.getDocument(caseId, filename, token);
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = originalName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Error downloading document:', error);
            alert('Failed to download document. Please try again.');
        }
    };

    const formatFileSize = (bytes: number): string => {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
    };

    const formatDate = (dateString: string): string => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getFileIcon = (mimetype: string): string => {
        if (mimetype.includes('pdf')) return '📄';
        if (mimetype.includes('image')) return '🖼️';
        if (mimetype.includes('word') || mimetype.includes('document')) return '📝';
        return '📎';
    };

    if (!documents || documents.length === 0) {
        return (
            <div className="document-viewer-empty">
                <FileText size={48} color="#ccc" />
                <p>No documents uploaded</p>
            </div>
        );
    }

    return (
        <div className="document-viewer">
            <h3 className="document-viewer-title">
                <FileText size={20} />
                Uploaded Documents ({documents.length})
            </h3>
            <div className="document-list">
                {documents.map((doc, index) => (
                    <div key={index} className="document-item">
                        <div className="document-icon">
                            {getFileIcon(doc.mimetype)}
                        </div>
                        <div className="document-info">
                            <div className="document-name">{doc.originalName}</div>
                            <div className="document-meta">
                                <span>{formatFileSize(doc.size)}</span>
                                <span>•</span>
                                <span>{formatDate(doc.uploadedAt)}</span>
                            </div>
                        </div>
                        <button
                            className="document-download-btn"
                            onClick={() => handleDownload(doc.filename, doc.originalName)}
                            title="Download document"
                        >
                            <Download size={18} />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default DocumentViewer;
