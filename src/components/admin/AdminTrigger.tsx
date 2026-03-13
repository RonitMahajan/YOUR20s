import { useEffect, useState } from 'react';
import { AdminLogin } from './AdminLogin';

const TRIGGER_KEYWORD = "kyaboltipublic";

export const AdminTrigger = () => {
    const [input, setInput] = useState("");
    const [showLogin, setShowLogin] = useState(false);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
                return;
            }

            const char = e.key.toLowerCase();
            if (!/^[a-z]$/.test(char)) return;

            setInput((prev) => {
                const next = (prev + char).slice(-TRIGGER_KEYWORD.length);
                if (next === TRIGGER_KEYWORD) {
                    setShowLogin(true);
                    return "";
                }
                return next;
            });
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    if (!showLogin) return null;

    return (
        <AdminLogin isOpen={showLogin} onClose={() => setShowLogin(false)} />
    );
};
