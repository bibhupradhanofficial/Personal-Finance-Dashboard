import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

const SubscriptionLogos = ({ subscriptions }) => {
    const [isOpen, setIsOpen] = useState(true);

    // Group subscriptions or just list them. 
    // We'll use Clearbit logo API: https://logo.clearbit.com/{domain}

    return (
        <div className="card mt-8 border-t-4 border-brand-primary">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center justify-between focus:outline-none"
            >
                <div>
                    <h3 className="text-xl font-bold text-white text-left">My Subscriptions</h3>
                    <p className="text-gray-400 text-sm text-left mt-1">{subscriptions.length} Active Services</p>
                </div>
                {isOpen ? <ChevronUp className="text-gray-400" /> : <ChevronDown className="text-gray-400" />}
            </button>

            {isOpen && (
                <div className="mt-6 animate-in slide-in-from-top-4 fade-in duration-300">
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-6">
                        {subscriptions.map((sub) => {
                            const domain = sub.domain || (sub.name.toLowerCase().replace(/\s+/g, '') + '.com');

                            return (
                                <div key={sub.id} className="flex flex-col items-center group cursor-pointer">
                                    <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center p-3 mb-3 group-hover:border-brand-primary/50 group-hover:bg-white/10 transition-all shadow-lg overflow-hidden">
                                        <img
                                            src={`https://logo.clearbit.com/${domain}`}
                                            alt={sub.name}
                                            className="w-full h-full object-contain filter grayscale group-hover:grayscale-0 transition-all duration-300"
                                            onError={(e) => {
                                                e.target.onerror = null;
                                                e.target.style.display = 'none';
                                                e.target.parentElement.innerHTML = '<span class="text-xs font-bold text-gray-400">' + sub.name.charAt(0) + '</span>';
                                            }}
                                        />
                                    </div>
                                    <span className="text-xs text-gray-400 group-hover:text-white text-center font-medium truncate w-full px-1">
                                        {sub.name}
                                    </span>
                                    <span className="text-[10px] text-gray-500 font-mono mt-1">
                                        ₹{sub.amount}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};

export default SubscriptionLogos;
