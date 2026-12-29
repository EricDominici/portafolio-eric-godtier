'use client';

import { useEffect, useState } from 'react';
import { MobileDock } from '@/components/frontier/MobileDock';

type CommandPaletteComponent = React.ComponentType<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenXRay: () => void;
}>;

/**
 * Capa global Frontier montada en layout.tsx:
 * - MobileDock (<768px) con @base-ui/react
 * - Carga 100% lazy de CommandPalette (cmdk) y XRayPanel (web-vitals + LoAF)
 *   -> 0 KB de X-Ray y cmdk en carga inicial de producción.
 */
export function FrontierChrome() {
  const [cmdkOpen, setCmdkOpen] = useState(false);
  const [CmdkComp, setCmdkComp] = useState<CommandPaletteComponent | null>(null);
  const [xrayOpen, setXrayOpen] = useState(false);
  const [XRayComp, setXRayComp] = useState<
    React.ComponentType<{ onClose: () => void }> | null
  >(null);

  const openCmdk = () => {
    setCmdkOpen(true);
    if (!CmdkComp) {
      void import('@/components/frontier/CommandPalette').then((mod) => {
        setCmdkComp(() => mod.CommandPalette);
      });
    }
  };

  const openXRay = () => {
    setXrayOpen(true);
    if (!XRayComp) {
      void import('@/components/frontier/XRayPanel').then((mod) => {
        setXRayComp(() => mod.XRayPanel);
      });
    }
  };

  useEffect(() => {
    const onOpenCmdk = () => openCmdk();
    const onOpenXrayEvt = () => openXRay();
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (!cmdkOpen) {
          openCmdk();
        } else {
          setCmdkOpen(false);
        }
      } else if (
        (e.metaKey || e.ctrlKey) &&
        e.shiftKey &&
        e.key.toLowerCase() === 'x'
      ) {
        e.preventDefault();
        if (!xrayOpen) {
          openXRay();
        } else {
          setXrayOpen(false);
        }
      }
    };

    window.addEventListener('continuum:open-cmdk', onOpenCmdk);
    window.addEventListener('continuum:open-xray', onOpenXrayEvt);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('continuum:open-cmdk', onOpenCmdk);
      window.removeEventListener('continuum:open-xray', onOpenXrayEvt);
      window.removeEventListener('keydown', onKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cmdkOpen, xrayOpen, CmdkComp, XRayComp]);

  return (
    <>
      {CmdkComp ? (
        <CmdkComp
          open={cmdkOpen}
          onOpenChange={setCmdkOpen}
          onOpenXRay={openXRay}
        />
      ) : null}
      <MobileDock onOpenSearch={openCmdk} onOpenXRay={openXRay} />
      {xrayOpen && XRayComp ? (
        <XRayComp onClose={() => setXrayOpen(false)} />
      ) : null}
    </>
  );
}
