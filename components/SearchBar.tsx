'use client';

import { useState } from 'react';

interface SearchBarProps {
    onSearch: (term: string) => void;
}

export default function SearchBar({ onSearch }: SearchBarProps) {
    const [searchTerm, setSearchTerm] = useState('');

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchTerm.trim()) {
            onSearch(searchTerm);
            setSearchTerm('');
        }
    };

    return (
        <div className="w-full max-w-md">
            <form onSubmit={handleSearch}>
                <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="SEARCH PROTOCOL..."
                    className="w-full bg-black/90 border border-monad-cyan text-monad-cyan px-4 py-3 md:px-6 md:py-4 
           font-orbitron text-sm md:text-lg tracking-wider rounded-full outline-none
           transition-all duration-300 text-center
           focus:shadow-[0_0_30px_rgba(0,255,255,0.4)] focus:bg-black/95
           backdrop-blur-lg placeholder:text-monad-cyan/50"
                />
            </form>
        </div>
    );
}
