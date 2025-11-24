'use client';

import { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { MonadSceneRef } from '../components/MonadScene';
import SearchBar from '../components/SearchBar';

const MonadScene = dynamic(() => import('../components/MonadScene'), { ssr: false });
import ControlPanel from '../components/ControlPanel';
import HunterAI from '../components/HunterAI';
import ScanningOverlay from '../components/ScanningOverlay';
import VoiceController from '../components/VoiceController';
import HandGestureController from '../components/HandGestureController';
import ResultsPanel from '../components/ResultsPanel';
import { DataPoint } from '../components/MonadParticles';

const logVoiceStatus = (status: string) => console.log("Voice:", status);
const logHandStatus = (status: string) => console.log("Hand:", status);

export default function Home() {
  const [isHandActive, setIsHandActive] = useState(false);
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [isSearchMode, setIsSearchMode] = useState(false);
  const [isScanning, setIsScanning] = useState(false);

  const [hunterText, setHunterText] = useState("SYSTEM READY");
  const [showHunter, setShowHunter] = useState(false);

  const [dataPoints, setDataPoints] = useState<DataPoint[]>([]);
  const [popupData, setPopupData] = useState<DataPoint | null>(null);

  const sceneRef = useRef<MonadSceneRef>(null);

  // Load Data
  // Load Data
  useEffect(() => {
    async function loadData() {
      try {
        const response = await fetch('/data.json');
        const points: DataPoint[] = await response.json();
        setDataPoints(points);
      } catch (e) {
        console.error("Error loading data:", e);
      }
    }
    loadData();
  }, []);

  const speak = (text: string) => {
    if ((window as unknown as { speak: (text: string) => void }).speak) {
      (window as unknown as { speak: (text: string) => void }).speak(text);
    }
  };

  const [searchResults, setSearchResults] = useState<DataPoint[]>([]);

  const handleFoundTargets = (targets: DataPoint[], term: string) => {
    setHunterText(`Found ${targets.length} matches.`);
    speak(`Scan complete. ${targets.length} targets identified.`);

    if (targets.length === 1) {
      setPopupData(targets[0]);
      // Call Gemini for description
      fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `Briefly describe the crypto project "${targets[0].name}" in a futuristic AI persona named Hunter. Keep it under 50 words.`
        })
      }).then(res => res.json()).then(data => {
        if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
          const reply = data.candidates[0].content.parts[0].text;
          setHunterText(reply);
          speak(reply);
        }
      }).catch(console.error);
    } else {
      setSearchResults(targets);
    }
  };

  const handleNoResults = (term: string) => {
    setHunterText(`Negative match for "${term}".`);
    speak("Negative match. No data found in current sector.");
    setTimeout(() => {
      setIsSearchMode(false);
      setShowHunter(false);
    }, 3000);
  };

  const handleSearch = async (term: string) => {
    console.log("Searching for:", term);
    setIsSearchMode(true);
    setIsScanning(true);
    setShowHunter(true);
    setHunterText(`Scanning sector for "${term}"...`);
    speak(`Initiating scan for ${term}`);

    // Determine delay based on term
    setIsScanning(false);
    setHunterText(`Engaging AI semantic analysis for "${term}"...`);

    try {
      // Call updated API with query - server handles data loading
      const response = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: term
        })
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }

      const data = await response.json();
      let aiMatches: string[] = [];

      if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
        const text = data.candidates[0].content.parts[0].text;
        // Extract JSON array from text (handle potential markdown formatting)
        const jsonMatch = text.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          aiMatches = JSON.parse(jsonMatch[0]);
        }
      }

      if (aiMatches.length > 0) {
        const aiTargets = dataPoints.filter(p => aiMatches.includes(p.name));
        if (aiTargets.length > 0) {
          handleFoundTargets(aiTargets, term);
        } else {
          handleNoResults(term);
        }
      } else {
        handleNoResults(term);
      }

    } catch (e) {
      console.error("AI Search Error:", e);
      setHunterText("AI Core Connection Failed.");
      speak("Connection to AI core failed.");
      setTimeout(() => handleNoResults(term), 2000);
    }
  };

  const handleCloseResults = () => {
    // Animation logic here (simplified for now)
    setPopupData(null);
    setSearchResults([]);
    setIsSearchMode(false);
    setShowHunter(false);
    if (sceneRef.current) sceneRef.current.resetRotation();
  };

  const handleVoiceCommand = (command: string, params?: string) => {
    if (command === 'search' && params) {
      handleSearch(params);
    } else if (command === 'reset') {
      setIsSearchMode(false);
      setShowHunter(false);
      setPopupData(null);
    } else if (command === 'expand') {
      // Expand logic if needed
    }
  };

  const [isExpanded, setIsExpanded] = useState(false);

  const handleHandRotate = (dx: number, dy: number) => {
    if (sceneRef.current) {
      sceneRef.current.rotateTo(dx, dy);
    }
  };

  const handleHandPinch = () => {
    // Mapped to PALM OPEN for Reset
    if (sceneRef.current) {
      sceneRef.current.resetRotation();
    }
  };

  return (
    <main className="relative w-full h-screen overflow-hidden text-white font-orbitron">

      {/* 3D Scene */}
      <MonadScene
        ref={sceneRef}
        data={dataPoints}
        onMarkerClick={setPopupData}
        onCoreClick={() => setIsExpanded(!isExpanded)}
        isSearchMode={isSearchMode}
        isScanning={isScanning}
        isExpanded={isExpanded}
        hasResult={!!popupData}
      />

      {/* UI Overlay */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-10">

        {/* Header */}
        <div className="absolute top-4 md:top-8 left-0 w-full flex justify-center pointer-events-auto px-4">
          <SearchBar onSearch={handleSearch} />
        </div>

        {/* Mobile Title - Below search bar */}
        <div className="md:hidden absolute top-20 left-0 w-full flex justify-center">
          <div className="text-center">
            <h1 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-monad-purple to-monad-cyan animate-pulse-glow">
              MONAD ELEMENT
            </h1>
            <p className="text-xs text-monad-cyan tracking-widest opacity-80">ECOSYSTEM EXPLORER</p>
          </div>
        </div>

        {/* Desktop Title - Top left */}
        <div className="hidden md:block absolute top-8 left-8">
          <h1 className="text-2xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-monad-purple to-monad-cyan animate-pulse-glow">
            MONAD ELEMENT
          </h1>
          <p className="text-xs md:text-sm text-monad-cyan tracking-widest opacity-80">MONAD ECOSYSTEM EXPLORER</p>
        </div>

        {/* Control Panel - Responsive positioning */}
        <div className="absolute bottom-4 left-4 md:bottom-8 md:left-8 pointer-events-auto">
          <ControlPanel
            isHandActive={isHandActive}
            toggleHand={() => setIsHandActive(!isHandActive)}
            isVoiceActive={isVoiceActive}
            toggleVoice={() => setIsVoiceActive(!isVoiceActive)}
          />
        </div>

        {/* Hunter AI Popup - Responsive positioning */}
        {(showHunter || isSearchMode) && !popupData && (
          <div className="absolute top-1/2 left-4 md:left-8 transform -translate-y-1/2 pointer-events-auto">
            <HunterAI text={hunterText} />
          </div>
        )}

        {/* Multi-Results Panel - Responsive grid */}
        {searchResults.length > 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-auto bg-black/90 backdrop-blur-md z-50">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 max-w-4xl max-h-[70vh] overflow-y-auto p-4">
              {searchResults.map((item, idx) => (
                <div key={idx}
                  onClick={() => setPopupData(item)}
                  className="bg-black/80 border border-monad-cyan/30 p-4 rounded hover:bg-monad-cyan/10 cursor-pointer transition-all hover:scale-105 hover:shadow-[0_0_15px_rgba(0,255,255,0.3)] flex flex-col items-center text-center"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.logo} alt={item.name} className="w-16 h-16 rounded-full mb-2" />
                  <h3 className="text-monad-cyan font-bold">{item.name}</h3>
                  <p className="text-xs text-gray-400">{item.type}</p>
                </div>
              ))}
            </div>
            <button
              onClick={handleCloseResults}
              className="mt-8 px-8 py-3 bg-monad-purple/20 border border-monad-purple text-monad-purple rounded hover:bg-monad-purple/40 transition-all font-bold tracking-widest hover:shadow-[0_0_20px_rgba(131,29,255,0.5)]"
            >
              CLOSE RESULTS
            </button>
          </div>
        )}

        {/* Results Panel */}
        <ResultsPanel data={popupData} onClose={handleCloseResults} />

        {/* Scanning Overlay */}
        {isScanning && <ScanningOverlay />}

      </div>

      {/* Controllers */}
      <VoiceController
        isActive={isVoiceActive}
        onCommand={handleVoiceCommand}
        onStatusChange={logVoiceStatus}
      />

      <HandGestureController
        isActive={isHandActive}
        onRotate={handleHandRotate}
        onPinch={handleHandPinch}
        onStatusChange={logHandStatus}
        onClose={() => setIsHandActive(false)}
      />

    </main>
  );
}
