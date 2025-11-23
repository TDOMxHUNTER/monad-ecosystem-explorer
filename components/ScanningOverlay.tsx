'use client';

export default function ScanningOverlay() {
    return (
        <div className="fixed inset-0 pointer-events-none z-[500]">
            <div className="absolute top-0 left-0 w-full h-[5px] bg-cyan-400 
                      shadow-[0_0_20px_#00ffff,0_0_40px_#00ffff] 
                      opacity-80 scan-line" />
        </div>
    );
}
