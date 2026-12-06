/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense } from 'react';
import { Toaster } from 'sonner';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import GithubStats from './components/GithubStats';
import Projects from './components/Projects';
import Experience from './components/Experience';
import Certificates from './components/Certificates';
import Services from './components/Services';
import Contact from './components/Contact';
import Footer from './components/Footer';
import PortfolioChatbot from "./components/PortfolioChatbot";

const ThreeBackground = lazy(() => import('./components/ThreeBackground'));

export default function App() {
  return (
    <div className="relative isolate min-h-screen overflow-clip bg-white font-sans text-zinc-900 selection:bg-cyan-400/30 dark:bg-[#070a12] dark:text-zinc-50">
      <Suspense fallback={null}>
        <ThreeBackground />
      </Suspense>
      <div className="relative z-10">
        <Toaster position="bottom-right" theme="system" />
        <Navbar />
        <main>
          <Hero />
          <About />
          <GithubStats />
          <Projects />
          <Experience />
          <Certificates />
          <Services />
          <Contact />
        </main>
        <Footer />
        <PortfolioChatbot />
      </div>
    </div>
  );
}
