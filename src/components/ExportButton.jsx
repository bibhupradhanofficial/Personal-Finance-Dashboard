import { Download } from 'lucide-react';
import { exportToCSV } from '../utils/storage';

const ExportButton = () => {
    return (
        <button
            onClick={exportToCSV}
            className="flex items-center px-4 py-2 bg-white/5 text-gray-300 rounded-lg hover:bg-white/10 hover:text-white transition-all font-medium border border-white/5 hover:border-brand-primary/30"
            title="Download CSV"
        >
            <Download className="h-5 w-5 mr-2" />
            Export Data
        </button>
    );
};

export default ExportButton;
