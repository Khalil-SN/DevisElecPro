import { useState, useEffect, useMemo, useRef } from 'react';
import html2pdf from 'html2pdf.js';
import { supabase } from './lib/supabase.js';
import {
  Zap, Plus, Trash2, FileText, Users, Package, Building2,
  Search, Printer, Share2, Copy, Edit3,
  Upload, X, Layers, Sparkles
} from 'lucide-react';

const INITIAL_CATALOG = [
  // 1. Tableau & Protection
  { id: 'tab-coffret-1', category: '1. Tableau & Protection', designation: 'Coffret électrique encastré/saillie 1 rangée (13 modules)', unit: 'U', unitPrice: 12000 },
  { id: 'tab-coffret-2', category: '1. Tableau & Protection', designation: 'Coffret électrique encastré/saillie 2 rangées (26 modules)', unit: 'U', unitPrice: 22000 },
  { id: 'tab-coffret-3', category: '1. Tableau & Protection', designation: 'Coffret électrique encastré/saillie 3 rangées (39 modules)', unit: 'U', unitPrice: 34000 },
  { id: 'tab-coffret-4', category: '1. Tableau & Protection', designation: 'Coffret électrique encastré/saillie 4 rangées (52 modules)', unit: 'U', unitPrice: 48000 },
  { id: 'tab-niche-mono', category: '1. Tableau & Protection', designation: 'Niche / Coffret compteur monophasé (type Senelec)', unit: 'U', unitPrice: 25000 },
  { id: 'tab-niche-tri', category: '1. Tableau & Protection', designation: 'Niche / Coffret compteur triphasé (type Senelec)', unit: 'U', unitPrice: 45000 },
  { id: 'tab-disj-branch-bi', category: '1. Tableau & Protection', designation: 'Disjoncteur de branchement bipolaire (15/45A - 30/60A)', unit: 'U', unitPrice: 28000 },
  { id: 'tab-disj-branch-tri', category: '1. Tableau & Protection', designation: 'Disjoncteur de branchement tétrapolaire', unit: 'U', unitPrice: 55000 },
  { id: 'tab-disj-compact', category: '1. Tableau & Protection', designation: 'Disjoncteur compact 80A à 125A 230V', unit: 'U', unitPrice: 45000 },
  { id: 'tab-inter-sect', category: '1. Tableau & Protection', designation: 'Interrupteur sectionneur modulaire 230V', unit: 'U', unitPrice: 9500 },
  { id: 'tab-repartiteur', category: '1. Tableau & Protection', designation: 'Répartiteur modulaire 230V', unit: 'U', unitPrice: 8500 },
  { id: 'tab-diff-40', category: '1. Tableau & Protection', designation: 'Interrupteur différentiel 40A 30mA Type AC/A', unit: 'U', unitPrice: 18500 },
  { id: 'tab-diff-63', category: '1. Tableau & Protection', designation: 'Interrupteur différentiel 63A 30mA Type AC/A', unit: 'U', unitPrice: 24000 },
  { id: 'tab-disj-10', category: '1. Tableau & Protection', designation: 'Disjoncteur divisionnaire 10A (Éclairage)', unit: 'U', unitPrice: 3000 },
  { id: 'tab-disj-16', category: '1. Tableau & Protection', designation: 'Disjoncteur divisionnaire 16A (Prises)', unit: 'U', unitPrice: 3000 },
  { id: 'tab-disj-20', category: '1. Tableau & Protection', designation: 'Disjoncteur divisionnaire 20A (Climatiseur / Spécialisé)', unit: 'U', unitPrice: 3500 },
  { id: 'tab-disj-32', category: '1. Tableau & Protection', designation: 'Disjoncteur divisionnaire 32A (Cuisinière / Chauffe-eau)', unit: 'U', unitPrice: 4500 },
  { id: 'tab-dismatic-16', category: '1. Tableau & Protection', designation: 'Disjoncteur Dismatic 16A blanc', unit: 'U', unitPrice: 4500 },
  { id: 'tab-parafoudre', category: '1. Tableau & Protection', designation: 'Parafoudre modulaire 230V', unit: 'U', unitPrice: 26000 },
  { id: 'tab-telerupteur', category: '1. Tableau & Protection', designation: 'Télérupteur modulaire 16A', unit: 'U', unitPrice: 11000 },
  { id: 'tab-minuterie', category: '1. Tableau & Protection', designation: 'Minuterie modulaire 230V', unit: 'U', unitPrice: 14500 },
  { id: 'tab-horloge', category: '1. Tableau & Protection', designation: 'Horloge modulaire programmable', unit: 'U', unitPrice: 18000 },
  { id: 'tab-sonnerie', category: '1. Tableau & Protection', designation: 'Sonnerie modulaire 230V', unit: 'U', unitPrice: 7500 },
  { id: 'tab-peigne', category: '1. Tableau & Protection', designation: 'Peigne de raccordement horizontal (Phase + Neutre)', unit: 'U', unitPrice: 4500 },
  { id: 'tab-piquet-terre', category: '1. Tableau & Protection', designation: 'Piquet de terre galvanisé/cuivré 1,5m + bride', unit: 'U', unitPrice: 6500 },
  { id: 'tab-barrette-terre', category: '1. Tableau & Protection', designation: 'Barrette de coupure de terre + câble cuivre nu 25mm²', unit: 'Ens', unitPrice: 8500 },

  // 2. Fils, Câbles & Conduits
  { id: 'fil-15-rigide', category: '2. Fils, Câbles & Conduits', designation: 'Fil rigide H07V-U 1,5 mm² (Rouge/Bleu/Vert-Jaune)', unit: 'Rouleau (100m)', unitPrice: 14500 },
  { id: 'fil-25-rigide', category: '2. Fils, Câbles & Conduits', designation: 'Fil rigide H07V-U 2,5 mm² (Rouge/Bleu/Vert-Jaune)', unit: 'Rouleau (100m)', unitPrice: 22500 },
  { id: 'fil-4-rigide', category: '2. Fils, Câbles & Conduits', designation: 'Fil rigide H07V-U 4 mm²', unit: 'Rouleau (100m)', unitPrice: 36000 },
  { id: 'fil-6-rigide', category: '2. Fils, Câbles & Conduits', designation: 'Fil rigide H07V-U 6 mm²', unit: 'Rouleau (100m)', unitPrice: 54000 },
  { id: 'fil-15-souple', category: '2. Fils, Câbles & Conduits', designation: 'Fil souple H07V-K 1,5 mm²', unit: 'Rouleau (100m)', unitPrice: 16000 },
  { id: 'fil-25-souple', category: '2. Fils, Câbles & Conduits', designation: 'Fil souple H07V-K 2,5 mm²', unit: 'Rouleau (100m)', unitPrice: 24500 },
  { id: 'fil-4-souple', category: '2. Fils, Câbles & Conduits', designation: 'Fil souple H07V-K 4 mm²', unit: 'Rouleau (100m)', unitPrice: 39000 },
  { id: 'fil-6-souple', category: '2. Fils, Câbles & Conduits', designation: 'Fil souple H07V-K 6 mm²', unit: 'Rouleau (100m)', unitPrice: 58000 },
  { id: 'cab-r2v-3g15', category: '2. Fils, Câbles & Conduits', designation: 'Câble rigide U-1000 R2V 3G1,5 mm²', unit: 'Rouleau (100m)', unitPrice: 48000 },
  { id: 'cab-r2v-3g25', category: '2. Fils, Câbles & Conduits', designation: 'Câble rigide U-1000 R2V 3G2,5 mm²', unit: 'Rouleau (100m)', unitPrice: 72000 },
  { id: 'cab-r2v-3g4', category: '2. Fils, Câbles & Conduits', designation: 'Câble rigide U-1000 R2V 3G4 mm²', unit: 'Rouleau (100m)', unitPrice: 115000 },
  { id: 'cab-r2v-3g6', category: '2. Fils, Câbles & Conduits', designation: 'Câble rigide U-1000 R2V 3G6 mm²', unit: 'Rouleau (100m)', unitPrice: 165000 },
  { id: 'cab-souple-2x15', category: '2. Fils, Câbles & Conduits', designation: 'Câble souple H07RN-F 2x1,5 mm²', unit: 'Rouleau (100m)', unitPrice: 38000 },
  { id: 'cab-souple-3g15', category: '2. Fils, Câbles & Conduits', designation: 'Câble souple H07RN-F 3G1,5 mm²', unit: 'Rouleau (100m)', unitPrice: 52000 },
  { id: 'cab-souple-3g25', category: '2. Fils, Câbles & Conduits', designation: 'Câble souple H07RN-F 3G2,5 mm²', unit: 'Rouleau (100m)', unitPrice: 78000 },
  { id: 'cab-souple-3g4', category: '2. Fils, Câbles & Conduits', designation: 'Câble souple H07RN-F 3G4 mm²', unit: 'Rouleau (100m)', unitPrice: 125000 },
  { id: 'tube-annele-9', category: '2. Fils, Câbles & Conduits', designation: 'Tube annelé Ø 9 mm', unit: 'Rouleau (100m)', unitPrice: 6000 },
  { id: 'tube-annele-11', category: '2. Fils, Câbles & Conduits', designation: 'Tube annelé Ø 11 mm', unit: 'Rouleau (100m)', unitPrice: 7000 },
  { id: 'tube-annele-13', category: '2. Fils, Câbles & Conduits', designation: 'Tube annelé Ø 13 mm', unit: 'Rouleau (100m)', unitPrice: 8000 },
  { id: 'tube-annele-16', category: '2. Fils, Câbles & Conduits', designation: 'Tube annelé Ø 16 mm', unit: 'Rouleau (100m)', unitPrice: 9500 },
  { id: 'tube-annele-20', category: '2. Fils, Câbles & Conduits', designation: 'Tube annelé Ø 20 mm', unit: 'Rouleau (100m)', unitPrice: 12000 },
  { id: 'tube-annele-25', category: '2. Fils, Câbles & Conduits', designation: 'Tube annelé Ø 25 mm', unit: 'Rouleau (100m)', unitPrice: 16500 },
  { id: 'tube-annele-32', category: '2. Fils, Câbles & Conduits', designation: 'Tube annelé Ø 32 mm', unit: 'Rouleau (100m)', unitPrice: 24000 },
  { id: 'tube-annele-40', category: '2. Fils, Câbles & Conduits', designation: 'Tube annelé Ø 40 mm', unit: 'Rouleau (100m)', unitPrice: 34000 },
  { id: 'tube-annele-50', category: '2. Fils, Câbles & Conduits', designation: 'Tube annelé Ø 50 mm', unit: 'Rouleau (100m)', unitPrice: 46000 },
  { id: 'tube-pvc-16', category: '2. Fils, Câbles & Conduits', designation: 'Tube PVC rigide IRL Ø16 (barre 3m)', unit: 'U', unitPrice: 800 },
  { id: 'tube-pvc-20', category: '2. Fils, Câbles & Conduits', designation: 'Tube PVC rigide IRL Ø20 (barre 3m)', unit: 'U', unitPrice: 1100 },
  { id: 'boite-enc-67', category: '2. Fils, Câbles & Conduits', designation: "Boîte d'encastrement Ø67 prof. 40/50mm", unit: 'U', unitPrice: 250 },
  { id: 'boite-deriv', category: '2. Fils, Câbles & Conduits', designation: 'Boîte de dérivation étanche 100x100mm', unit: 'U', unitPrice: 1500 },
  { id: 'wago-boite', category: '2. Fils, Câbles & Conduits', designation: 'Bornes de connexion rapide type Wago (lot de 50)', unit: 'Boîte', unitPrice: 4500 },

  // 3. Appareillage
  { id: 'app-inter-sa', category: '3. Appareillage', designation: 'Interrupteur simple allumage complet', unit: 'U', unitPrice: 1500 },
  { id: 'app-inter-da', category: '3. Appareillage', designation: 'Interrupteur double allumage complet', unit: 'U', unitPrice: 2200 },
  { id: 'app-inter-vv', category: '3. Appareillage', designation: 'Interrupteur va-et-vient complet', unit: 'U', unitPrice: 1800 },
  { id: 'app-permutateur', category: '3. Appareillage', designation: 'Interrupteur permutateur complet', unit: 'U', unitPrice: 3200 },
  { id: 'app-bp', category: '3. Appareillage', designation: 'Bouton poussoir encastré complet', unit: 'U', unitPrice: 2000 },
  { id: 'app-bp-lum', category: '3. Appareillage', designation: 'Poussoir lumineux avec voyant', unit: 'U', unitPrice: 2800 },
  { id: 'app-variateur', category: '3. Appareillage', designation: 'Variateur de lumière rotatif/poussoir', unit: 'U', unitPrice: 8500 },
  { id: 'app-detecteur-mvt', category: '3. Appareillage', designation: 'Interrupteur détecteur de mouvement mural', unit: 'U', unitPrice: 9500 },
  { id: 'app-volet-3pos', category: '3. Appareillage', designation: 'Interrupteur / Poussoir volet roulant 3 positions', unit: 'U', unitPrice: 4500 },
  { id: 'app-vmc-2pos', category: '3. Appareillage', designation: 'Interrupteur VMC 2 positions', unit: 'U', unitPrice: 3500 },
  { id: 'app-prise-2pt', category: '3. Appareillage', designation: 'Prise de courant 2P+T 16A complète', unit: 'U', unitPrice: 1800 },
  { id: 'app-prise-etanche', category: '3. Appareillage', designation: 'Prise de courant 2P+T étanche IP55', unit: 'U', unitPrice: 3500 },
  { id: 'app-prise-usb', category: '3. Appareillage', designation: 'Prise murale 2 ports USB (ou 2P+T + USB)', unit: 'U', unitPrice: 6500 },
  { id: 'app-prise-tv', category: '3. Appareillage', designation: 'Prise Télévision simple / TV F', unit: 'U', unitPrice: 2500 },
  { id: 'app-prise-tv-sat', category: '3. Appareillage', designation: 'Prise TV / Radio / SAT triple sortie', unit: 'U', unitPrice: 4500 },
  { id: 'app-prise-rj45', category: '3. Appareillage', designation: 'Prise informatique Ethernet RJ45 Cat.6', unit: 'U', unitPrice: 3500 },
  { id: 'app-prise-tel', category: '3. Appareillage', designation: 'Prise téléphone RJ11 / RJ12 Cat.3', unit: 'U', unitPrice: 2500 },

  // 4. Éclairage
  { id: 'ecl-spot-led', category: '4. Éclairage', designation: 'Spot LED encastrable 7W / 9W blanc chaud ou froid', unit: 'U', unitPrice: 2500 },
  { id: 'ecl-plafonnier', category: '4. Éclairage', designation: 'Plafonnier LED rond/carré 18W / 24W', unit: 'U', unitPrice: 6500 },
  { id: 'ecl-reglette', category: '4. Éclairage', designation: 'Réglette LED 120cm 36W complète', unit: 'U', unitPrice: 4500 },
  { id: 'ecl-hublot', category: '4. Éclairage', designation: 'Hublot LED étanche extérieur IP65', unit: 'U', unitPrice: 5500 },
  { id: 'ecl-projecteur', category: '4. Éclairage', designation: 'Projecteur LED extérieur 50W IP65', unit: 'U', unitPrice: 12000 },

  // 5. Gros équipements / Spécialisés
  { id: 'spe-clim', category: '5. Gros équipements / Spécialisés', designation: 'Kit alimentation climatiseur split (Disj 20A + câble + sortie)', unit: 'Ens', unitPrice: 18000 },
  { id: 'spe-chauffe-eau', category: '5. Gros équipements / Spécialisés', designation: 'Kit raccordement chauffe-eau électrique', unit: 'Ens', unitPrice: 15000 },
  { id: 'spe-surpresseur', category: '5. Gros équipements / Spécialisés', designation: 'Coffret commande & protection pompe surpresseur', unit: 'Ens', unitPrice: 35000 },
  { id: 'spe-visiophone', category: '5. Gros équipements / Spécialisés', designation: 'Kit interphone / visiophone filaire complet', unit: 'Ens', unitPrice: 65000 }
];

const DEFAULT_PROFILE = {
  companyName: 'Élec Services Dakar',
  phone: '+221 77 000 00 00',
  whatsapp: '+221 77 000 00 00',
  address: 'Keur Massar / Dakar, Sénégal',
  ninea: '',
  rc: '',
  paymentTerms: "70 % d'acompte au démarrage pour l'achat du matériel, 30 % à la fin des travaux.",
  validityDays: 15,
  logo: ''
};

const formatFCFA = (amount) => {
  const num = Math.round(Number(amount) || 0);
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' FCFA';
};

const isCableOrConduit = (item) => {
  const name = (item.designation || '').toLowerCase();
  const cat = (item.category || '').toLowerCase();
  return (
    cat.includes('fils, câbles') ||
    name.includes('fil ') ||
    name.includes('câble') ||
    name.includes('tube annelé') ||
    name.includes('gaine')
  );
};

const getLocalDate = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Identifiant stable pour chaque document. Les anciens devis sans ID reçoivent
// une identité déterministe afin que deux appareils reconnaissent le même document.
const createDocumentId = (prefix = 'q') => {
  const randomId = globalThis.crypto?.randomUUID?.();
  return randomId ? `${prefix}-${randomId}` : `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
};

const normalizeQuoteIdentity = (quote) => {
  if (quote?.id) return quote;
  const legacyKey = [
    String(quote?.type || 'Devis').trim().toLowerCase(),
    String(quote?.number || '').trim().toUpperCase(),
    String(quote?.clientName || '').trim().toLowerCase()
  ].join('|');
  let hash = 2166136261;
  for (let i = 0; i < legacyKey.length; i += 1) {
    hash ^= legacyKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return { ...quote, id: `legacy-${(hash >>> 0).toString(36)}` };
};

// La fusion utilise désormais l'ID permanent, jamais le numéro seul.
const mergeQuotesById = (localQuotes = [], cloudQuotes = [], deletedQuoteIds = []) => {
  const result = [];
  const positions = new Map();
  const deleted = new Set((deletedQuoteIds || []).map((id) => String(id)));
  const timestampOf = (quote) => {
    const value = quote?.updatedAt || quote?.updated_at || quote?.modifiedAt || quote?.modified_at;
    const time = value ? new Date(value).getTime() : 0;
    return Number.isFinite(time) ? time : 0;
  };
  (cloudQuotes || []).map(normalizeQuoteIdentity).forEach((quote) => {
    const key = String(quote.id);
    if (deleted.has(key) || positions.has(key)) return;
    positions.set(key, result.length);
    result.push(quote);
  });
  (localQuotes || []).map(normalizeQuoteIdentity).forEach((quote) => {
    const key = String(quote.id);
    if (deleted.has(key)) return;
    if (!positions.has(key)) {
      positions.set(key, result.length);
      result.push(quote);
      return;
    }
    const index = positions.get(key);
    const existing = result[index];
    const sameDocument = String(existing.number || '').trim().toUpperCase() === String(quote.number || '').trim().toUpperCase()
      && String(existing.clientName || '').trim().toLowerCase() === String(quote.clientName || '').trim().toLowerCase()
      && String(existing.type || 'Devis') === String(quote.type || 'Devis');
    // Une collision d'ID avec des documents métier différents ne doit jamais écraser
    // l'un des deux : on conserve les deux entrées pour contrôle.
    if (!sameDocument) {
      result.push({ ...quote, id: createDocumentId('q-conflict') });
      return;
    }
    if (timestampOf(quote) > timestampOf(existing)) result[index] = quote;
  });
  return result;
};



// Fusion à trois voies des lignes d'un même devis.
// Une ligne est identifiée par son ID ; deux appareils peuvent donc modifier
// des lignes distinctes sans se bloquer. Une divergence sur la même ligne
// reste un vrai conflit et n'est jamais écrasée.
const mergeQuoteThreeWay = (base, local, remote) => {
  if (!base || !local || !remote || String(base.id) !== String(local.id) || String(base.id) !== String(remote.id)) return null;
  const merged = { ...remote };
  const keys = new Set([...Object.keys(base), ...Object.keys(local), ...Object.keys(remote)]);
  keys.delete('lines');
  keys.delete('updatedAt');
  for (const key of keys) {
    const b = JSON.stringify(base[key]);
    const l = JSON.stringify(local[key]);
    const r = JSON.stringify(remote[key]);
    const lc = l !== b;
    const rc = r !== b;
    if (lc && rc && l !== r) return null;
    if (lc) merged[key] = local[key];
  }

  const baseLines = Array.isArray(base.lines) ? base.lines : [];
  const localLines = Array.isArray(local.lines) ? local.lines : [];
  const remoteLines = Array.isArray(remote.lines) ? remote.lines : [];
  const idOf = (line) => String(line?.id || '');
  if ([...baseLines, ...localLines, ...remoteLines].some((line) => !idOf(line))) return null;
  const bm = new Map(baseLines.map((line) => [idOf(line), line]));
  const lm = new Map(localLines.map((line) => [idOf(line), line]));
  const rm = new Map(remoteLines.map((line) => [idOf(line), line]));
  const ids = [...new Set([...baseLines, ...localLines, ...remoteLines].map(idOf))];
  const result = [];
  for (const id of ids) {
    const b = bm.get(id);
    const l = lm.get(id);
    const rr = rm.get(id);
    if (!b) {
      if (l && rr && JSON.stringify(l) !== JSON.stringify(rr)) return null;
      if (l || rr) result.push(l || rr);
      continue;
    }
    if (!l || !rr) {
      const surviving = l || rr;
      const otherChanged = surviving && JSON.stringify(surviving) !== JSON.stringify(b);
      if (otherChanged) return null;
      // Une suppression est acceptée seulement si l'autre appareil n'a pas modifié la ligne.
      continue;
    }
    const line = { ...rr };
    const lineKeys = new Set([...Object.keys(b), ...Object.keys(l), ...Object.keys(rr)]);
    for (const key of lineKeys) {
      const bv = JSON.stringify(b[key]);
      const lv = JSON.stringify(l[key]);
      const rv = JSON.stringify(rr[key]);
      const localChanged = lv !== bv;
      const remoteChanged = rv !== bv;
      if (localChanged && remoteChanged && lv !== rv) return null;
      if (localChanged) line[key] = l[key];
    }
    result.push(line);
  }
  merged.lines = result;
  merged.updatedAt = new Date().toISOString();
  return merged;
};

const mergePayloadThreeWay = (base, local, remote) => {
  if (!base || !local || !remote) return null;
  const merged = { ...remote };
  for (const key of ['profile', 'catalog', 'clients', 'deletedQuoteIds']) {
    const b = JSON.stringify(base[key]);
    const l = JSON.stringify(local[key]);
    const r = JSON.stringify(remote[key]);
    const lc = l !== b;
    const rc = r !== b;
    if (lc && rc && l !== r) return null;
    if (lc) merged[key] = local[key];
  }

  const baseQuotes = Array.isArray(base.quotes) ? base.quotes : [];
  const localQuotes = Array.isArray(local.quotes) ? local.quotes : [];
  const remoteQuotes = Array.isArray(remote.quotes) ? remote.quotes : [];
  const bm = new Map(baseQuotes.map((q) => [String(q.id), q]));
  const lm = new Map(localQuotes.map((q) => [String(q.id), q]));
  const rm = new Map(remoteQuotes.map((q) => [String(q.id), q]));
  const allIds = new Set([...bm.keys(), ...lm.keys(), ...rm.keys()]);
  const mergedQuotes = [];
  for (const id of allIds) {
    const b = bm.get(id);
    const l = lm.get(id);
    const rr = rm.get(id);
    if (!b) {
      if (l && rr && JSON.stringify(l) !== JSON.stringify(rr)) return null;
      if (l || rr) mergedQuotes.push(l || rr);
      continue;
    }
    if (!l || !rr) {
      const survivor = l || rr;
      if (survivor && JSON.stringify(survivor) !== JSON.stringify(b)) return null;
      continue;
    }
    const quote = mergeQuoteThreeWay(b, l, rr);
    if (!quote) return null;
    mergedQuotes.push(quote);
  }
  merged.quotes = mergedQuotes;
  return merged;
};

const nextDocumentNumber = (documents, prefix, date = getLocalDate()) => {
  const year = date.slice(0, 4);
  const pattern = new RegExp(`^${prefix}-${year}-(\\d+)$`);
  const highest = (documents || []).reduce((max, document) => {
    const match = String(document.number || '').match(pattern);
    return match ? Math.max(max, Number(match[1]) || 0) : max;
  }, 0);
  return `${prefix}-${year}-${String(highest + 1).padStart(3, '0')}`;
};

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const isAndroid = /Android/i.test(navigator.userAgent);

  // À l'ouverture de l'aperçu, repartir systématiquement du haut
  // au lieu de conserver la position de défilement de l'éditeur.
  useEffect(() => {
    if (activeTab !== 'preview') return;
    window.scrollTo(0, 0);
    const frame = window.requestAnimationFrame(() => window.scrollTo(0, 0));
    return () => window.cancelAnimationFrame(frame);
  }, [activeTab]);
  const [storageWarning, setStorageWarning] = useState('');
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [dataReady, setDataReady] = useState(false);
  const [syncEnabled, setSyncEnabled] = useState(false);
  const [syncStatus, setSyncStatus] = useState('Connexion à Supabase…');
  const [syncTestCode, setSyncTestCode] = useState('');
  const [syncConflict, setSyncConflict] = useState(false);
  const [conflictResolving, setConflictResolving] = useState(false);
  const [syncRetryTick, setSyncRetryTick] = useState(0);
  const [cloudLoadRetryTick, setCloudLoadRetryTick] = useState(0);
  const [pullRefreshing, setPullRefreshing] = useState(false);
  const [cloudBackupHistory, setCloudBackupHistory] = useState([]);
  const [cloudBackupHistoryLoading, setCloudBackupHistoryLoading] = useState(false);
  const [cloudBackupHistoryError, setCloudBackupHistoryError] = useState('');
  const [cloudRestoreBusy, setCloudRestoreBusy] = useState(false);
  const [cloudBackupPreview, setCloudBackupPreview] = useState(null);
  const syncUpdatedAtRef = useRef(null);
  const syncBusyRef = useRef(false);
  const syncedPayloadSignatureRef = useRef(null);
  const currentPayloadRef = useRef(null);
  const syncedPayloadRef = useRef(null);
  const [authMode, setAuthMode] = useState('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authMessage, setAuthMessage] = useState('');
  const [authBusy, setAuthBusy] = useState(false);



  // Profil artisan
  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('dep_profile_v2');
      return saved ? { ...DEFAULT_PROFILE, ...JSON.parse(saved) } : DEFAULT_PROFILE;
    } catch {
      return DEFAULT_PROFILE;
    }
  });

  // Catalogue avec fusion intelligente (conserve les prix modifiés et ajoute les nouvelles refs)
  const [catalog, setCatalog] = useState(() => {
    try {
      const saved = localStorage.getItem('dep_catalog_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        const priceMap = new Map(parsed.map((i) => [i.id, i.unitPrice]));
        const customItems = parsed.filter((i) => !INITIAL_CATALOG.some((init) => init.id === i.id));
        const mergedInitial = INITIAL_CATALOG.map((init) => ({
          ...init,
          unitPrice: priceMap.has(init.id) ? priceMap.get(init.id) : init.unitPrice
        }));
        return [...mergedInitial, ...customItems];
      }
      return INITIAL_CATALOG;
    } catch {
      return INITIAL_CATALOG;
    }
  });

  // Clients
  const [clients, setClients] = useState(() => {
    try {
      const saved = localStorage.getItem('dep_clients_v2');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Devis
  const [quotes, setQuotes] = useState(() => {
    try {
      const saved = localStorage.getItem('dep_quotes_v2');
      if (saved) {
        return JSON.parse(saved).map((q) => ({
          ...normalizeQuoteIdentity(q),
          lines: (q.lines || []).map((l) => ({
            ...l,
            designation: (l.designation || '').replace(/Gaine ICTA/gi, 'Tube annelé')
          }))
        }));
      }
      return [];
    } catch {
      return [];
    }
  });

  const [deletedQuoteIds, setDeletedQuoteIds] = useState(() => {
    try {
      const saved = localStorage.getItem('dep_deleted_quote_ids_v1');
      return saved ? [...new Set(JSON.parse(saved).map(String))] : [];
    } catch {
      return [];
    }
  });
  const [currentQuoteId, setCurrentQuoteId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('Tous');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Espèces');
  const [paymentNote, setPaymentNote] = useState('');

  // Sauvegarde automatique locale
  useEffect(() => {
    try { localStorage.setItem('dep_profile_v2', JSON.stringify(profile)); }
    catch { setStorageWarning('Le stockage local est saturé ou indisponible. Exportez immédiatement une sauvegarde et libérez de l’espace.'); }
  }, [profile]);

  useEffect(() => {
    try { localStorage.setItem('dep_catalog_v2', JSON.stringify(catalog)); }
    catch { setStorageWarning('Le stockage local est saturé ou indisponible. Exportez immédiatement une sauvegarde et libérez de l’espace.'); }
  }, [catalog]);

  useEffect(() => {
    try { localStorage.setItem('dep_clients_v2', JSON.stringify(clients)); }
    catch { setStorageWarning('Le stockage local est saturé ou indisponible. Exportez immédiatement une sauvegarde et libérez de l’espace.'); }
  }, [clients]);

  useEffect(() => {
    try { localStorage.setItem('dep_quotes_v2', JSON.stringify(quotes)); }
    catch { setStorageWarning('Le stockage local est saturé ou indisponible. Exportez immédiatement une sauvegarde et libérez de l’espace.'); }
  }, [quotes]);

  useEffect(() => {
    try { localStorage.setItem('dep_deleted_quote_ids_v1', JSON.stringify(deletedQuoteIds)); }
    catch { setStorageWarning('La liste des suppressions n’a pas pu être sauvegardée localement. Exportez une sauvegarde dès que possible.'); }
  }, [deletedQuoteIds]);

  const currentQuote = useMemo(
    () => quotes.find((q) => q.id === currentQuoteId) || quotes[0],
    [quotes, currentQuoteId]
  );

  // Calculs financiers d'un devis
  const calculateTotals = (quote) => {
    if (!quote) return { matTotal: 0, laborTotal: 0, subtotal: 0, tvaAmount: 0, grandTotal: 0, depositAmount: 0 };
    const matTotal = (quote.lines || []).reduce((sum, l) => sum + Math.round((l.qty || 0) * (l.unitPrice || 0)), 0);
    const laborTotal = quote.laborUsePercent
      ? Math.round((matTotal * (quote.laborPercent || 0)) / 100)
      : Math.round(quote.laborDirectAmount || 0);
    const subtotal = matTotal + laborTotal;
    const tvaAmount = quote.enableTva ? Math.round(subtotal * 0.18) : 0;
    const grandTotal = subtotal + tvaAmount;
    const depositAmount = Math.round((grandTotal * (quote.depositPercent || 0)) / 100);
    return { matTotal, laborTotal, subtotal, tvaAmount, grandTotal, depositAmount };
  };

  const getPaymentSummary = (quote) => {
    const total = calculateTotals(quote).grandTotal;
    const payments = Array.isArray(quote?.payments) ? quote.payments : [];
    const paid = payments.reduce((sum, payment) => sum + Math.max(0, Number(payment.amount) || 0), 0);
    return { total, paid, remaining: Math.max(0, total - paid), payments };
  };

  const handleAddPayment = () => {
    if (!currentQuote || currentQuote.type !== 'Facture') return;
    const summary = getPaymentSummary(currentQuote);
    const amount = Math.round(Number(paymentAmount));
    if (!Number.isFinite(amount) || amount <= 0) {
      window.alert('Saisissez un montant supérieur à zéro.');
      return;
    }
    if (amount > summary.remaining) {
      window.alert('Le montant dépasse le solde restant de ' + formatFCFA(summary.remaining) + '.');
      return;
    }
    const payments = [...summary.payments, {
      id: 'pay-' + Date.now(),
      amount,
      date: getLocalDate(),
      method: paymentMethod,
      note: paymentNote.trim()
    }];
    const nextPaid = summary.paid + amount;
    updateCurrentQuote({
      payments,
      status: nextPaid >= summary.total ? 'Payée' : 'Partiellement payée'
    });
    setPaymentAmount('');
    setPaymentNote('');
  };

  const updateCurrentQuote = (updater) => {
    if (!currentQuote) return;
    setQuotes((prev) =>
      prev.map((q) => {
        if (q.id !== currentQuote.id) return q;
        const changes = typeof updater === 'function' ? updater(q) : updater;
        const nextQuote = { ...q, ...changes, updatedAt: new Date().toISOString() };

        // Le statut d'une facture est toujours calculé depuis les règlements réels
        // et le montant actuel : une modification du devis ne laisse pas un statut périmé.
        if (nextQuote.type === 'Facture') {
          const payments = Array.isArray(nextQuote.payments) ? nextQuote.payments : [];
          const paid = payments.reduce(
            (sum, payment) => sum + Math.max(0, Number(payment.amount) || 0),
            0
          );
          const total = calculateTotals(nextQuote).grandTotal;
          if (paid > 0) {
            nextQuote.status = paid >= total ? 'Payée' : 'Partiellement payée';
          } else {
            nextQuote.status = 'En attente';
          }
        }

        return nextQuote;
      })
    );
  };

  // Créer un nouveau devis
  const handleCreateNewQuote = (prefillClient = null) => {
    const today = getLocalDate();
    const newQuote = {
      id: createDocumentId('q'),
      number: nextDocumentNumber(quotes, 'DEV', today),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      type: 'Devis',
      date: today,
      status: 'Brouillon',
      clientId: prefillClient?.id || '',
      clientName: prefillClient?.name || '',
      clientPhone: prefillClient?.phone || '+221 ',
      siteAddress: prefillClient?.address || '',
      lines: [],
      laborUsePercent: false,
      laborDirectAmount: 0,
      laborPercent: 35,
      enableTva: false,
      depositPercent: 70,
      showUnitPrices: true,
      notes: ''
    };
    setQuotes((prev) => [newQuote, ...prev]);
    setCurrentQuoteId(newQuote.id);
    setActiveTab('editor');
  };

  const handleDuplicateQuote = (quote) => {
    const today = getLocalDate();
    const copy = {
      ...quote,
      id: createDocumentId('q'),
      number: nextDocumentNumber(quotes, 'DEV', today),
      createdAt: new Date().toISOString(),
      type: 'Devis',
      date: today,
      status: 'Brouillon',
      updatedAt: new Date().toISOString(),
      lines: quote.lines.map((l, idx) => ({ ...l, id: 'l-' + Date.now() + '-' + idx }))
    };
    setQuotes((prev) => [copy, ...prev]);
    setCurrentQuoteId(copy.id);
    setActiveTab('editor');
  };

  // Créer une facture liée au devis accepté sans écraser le document d'origine.
  const handleConvertToInvoice = (quote) => {
    if (!quote || quote.status !== 'Accepté') {
      window.alert('Marquez d’abord le devis comme accepté avant de créer sa facture.');
      return;
    }
    if (quotes.some((item) => item.sourceQuoteId === quote.id)) {
      window.alert('Une facture existe déjà pour ce devis.');
      return;
    }
    const now = new Date().toISOString();
    const invoice = {
      ...quote,
      id: createDocumentId('fac'),
      number: nextDocumentNumber(quotes, 'FAC'),
      createdAt: now,
      type: 'Facture',
      status: 'En attente',
      date: getLocalDate(),
      sourceQuoteId: quote.id,
      updatedAt: now,
      lines: (quote.lines || []).map((line, index) => ({
        ...line,
        id: `fac-line-${Date.now()}-${index}`
      }))
    };
    setQuotes((prev) => [
      invoice,
      ...prev.map((item) => item.id === quote.id
        ? { ...item, status: 'Accepté', updatedAt: now }
        : item)
    ]);
    setCurrentQuoteId(invoice.id);
    setActiveTab('preview');
  };

  // Bascule Rouleau (100m) / Mètre (m)
  const handleToggleUnitMode = (lineId, newUnit) => {
    updateCurrentQuote((q) => ({
      ...q,
      lines: q.lines.map((line) => {
        if (line.id !== lineId || line.unit === newUnit) return line;
        const catItem = catalog.find((c) => c.id === line.catalogId);
        const rollPrice = catItem
          ? catItem.unitPrice
          : line.unit === 'm'
          ? line.unitPrice * 100
          : line.unitPrice;
        const updatedPrice = newUnit === 'm' ? rollPrice / 100 : rollPrice;
        return { ...line, unit: newUnit, unitPrice: updatedPrice };
      })
    }));
  };

  // Assistant pièce par pièce
  const [rooms, setRooms] = useState([
    { id: 'r-1', name: 'Salon / Séjour', lights: 4, sockets: 6, ac: 1, waterHeater: 0 },
    { id: 'r-2', name: 'Chambre Principale', lights: 2, sockets: 4, ac: 1, waterHeater: 0 },
    { id: 'r-3', name: 'Cuisine', lights: 2, sockets: 5, ac: 0, waterHeater: 1 }
  ]);

  const applyRoomEstimation = () => {
    const totLights = rooms.reduce((s, r) => s + (Number(r.lights) || 0), 0);
    const totSockets = rooms.reduce((s, r) => s + (Number(r.sockets) || 0), 0);
    const totAc = rooms.reduce((s, r) => s + (Number(r.ac) || 0), 0);
    const totWh = rooms.reduce((s, r) => s + (Number(r.waterHeater) || 0), 0);

    const estFil15 = Math.max(1, Math.ceil((totLights * 15) / 100));
    const estFil25 = Math.max(1, Math.ceil(((totSockets + totAc + totWh) * 18) / 100));
    const estTube16 = Math.max(1, Math.ceil((totLights * 12) / 100));
    const estTube20 = Math.max(1, Math.ceil(((totSockets + totAc + totWh) * 14) / 100));
    const estBoites = totLights + totSockets + totAc + totWh;

    const findPrice = (id, fallback) => catalog.find((c) => c.id === id)?.unitPrice || fallback;

    const generatedLines = [
      { id: 'est-' + Date.now() + '-1', catalogId: 'fil-15-rigide', category: '2. Fils, Câbles & Conduits', designation: 'Fil rigide H07V-U 1,5 mm² (Rouge/Bleu/Vert-Jaune)', unit: 'Rouleau (100m)', qty: estFil15, unitPrice: findPrice('fil-15-rigide', 14500) },
      { id: 'est-' + Date.now() + '-2', catalogId: 'fil-25-rigide', category: '2. Fils, Câbles & Conduits', designation: 'Fil rigide H07V-U 2,5 mm² (Rouge/Bleu/Vert-Jaune)', unit: 'Rouleau (100m)', qty: estFil25, unitPrice: findPrice('fil-25-rigide', 22500) },
      { id: 'est-' + Date.now() + '-3', catalogId: 'tube-annele-16', category: '2. Fils, Câbles & Conduits', designation: 'Tube annelé Ø 16 mm', unit: 'Rouleau (100m)', qty: estTube16, unitPrice: findPrice('tube-annele-16', 9500) },
      { id: 'est-' + Date.now() + '-4', catalogId: 'tube-annele-20', category: '2. Fils, Câbles & Conduits', designation: 'Tube annelé Ø 20 mm', unit: 'Rouleau (100m)', qty: estTube20, unitPrice: findPrice('tube-annele-20', 12000) },
      { id: 'est-' + Date.now() + '-5', catalogId: 'boite-enc-67', category: '2. Fils, Câbles & Conduits', designation: "Boîte d'encastrement Ø67 prof. 40/50mm", unit: 'U', qty: estBoites, unitPrice: findPrice('boite-enc-67', 250) },
      { id: 'est-' + Date.now() + '-6', catalogId: 'app-inter-sa', category: '3. Appareillage', designation: 'Interrupteur simple allumage complet', unit: 'U', qty: totLights, unitPrice: findPrice('app-inter-sa', 1500) },
      { id: 'est-' + Date.now() + '-7', catalogId: 'app-prise-2pt', category: '3. Appareillage', designation: 'Prise de courant 2P+T 16A complète', unit: 'U', qty: totSockets, unitPrice: findPrice('app-prise-2pt', 1800) },
      { id: 'est-' + Date.now() + '-8', catalogId: 'tab-disj-10', category: '1. Tableau & Protection', designation: 'Disjoncteur divisionnaire 10A (Éclairage)', unit: 'U', qty: Math.max(1, Math.ceil(totLights / 8)), unitPrice: findPrice('tab-disj-10', 3000) },
      { id: 'est-' + Date.now() + '-9', catalogId: 'tab-disj-16', category: '1. Tableau & Protection', designation: 'Disjoncteur divisionnaire 16A (Prises)', unit: 'U', qty: Math.max(1, Math.ceil(totSockets / 8)), unitPrice: findPrice('tab-disj-16', 3000) }
    ];

    if (totAc > 0) {
      generatedLines.push({ id: 'est-' + Date.now() + '-10', catalogId: 'tab-disj-20', category: '1. Tableau & Protection', designation: 'Disjoncteur divisionnaire 20A (Climatiseur / Spécialisé)', unit: 'U', qty: totAc, unitPrice: findPrice('tab-disj-20', 3500) });
    }
    if (totWh > 0) {
      generatedLines.push({ id: 'est-' + Date.now() + '-11', catalogId: 'spe-chauffe-eau', category: '5. Gros équipements / Spécialisés', designation: 'Kit raccordement chauffe-eau électrique', unit: 'Ens', qty: totWh, unitPrice: findPrice('spe-chauffe-eau', 15000) });
    }

    updateCurrentQuote((q) => ({ ...q, lines: [...q.lines, ...generatedLines] }));
  };

  // Normalise les numéros sénégalais et internationaux pour wa.me
  const normalizeWhatsAppPhone = (value) => {
    let digits = String(value || '').replace(/\D/g, '');
    if (digits.startsWith('00')) digits = digits.slice(2);
    if (digits.length === 9) digits = '221' + digits;
    if (digits.startsWith('221') && digits.length === 12) return digits;
    // Les numéros internationaux déjà saisis avec leur indicatif sont conservés.
    if (digits.length >= 10 && digits.length <= 15) return digits;
    return '';
  };
  // Génère un vrai PDF à partir de la feuille A4 affichée.
  const createQuotePdf = async (quote) => {
    const element = document.getElementById('quote-pdf-sheet');
    if (!element) throw new Error("Ouvrez d'abord l'aperçu du document.");

    const safeNumber = String(quote.number || 'devis').replace(/[^a-z0-9-_]/gi, '-');
    const filename = `${safeNumber}.pdf`;
    // Correctif de capture réservé à iOS : le rendu Android conserve strictement
    // ses styles et sa mise en page d'origine.
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const header = element.querySelector('.border-b-2.border-slate-900');
    const brandBlock = header?.firstElementChild;
    const brandLogo = brandBlock?.firstElementChild;
    const brandDetails = brandBlock?.lastElementChild;
    const titleBlock = header?.lastElementChild;
    const badge = titleBlock?.firstElementChild;
    const badgeText = badge?.firstElementChild;
    const tables = Array.from(element.querySelectorAll('table'));
    const tableCells = tables.flatMap((table) => Array.from(table.querySelectorAll('th, td')));
    const sheetChildren = Array.from(element.children);
    const clientBlock = sheetChildren[1];
    const totalsGrid = element.querySelector('.grid.grid-cols-1.sm\\:grid-cols-2');
    const totalsCard = totalsGrid?.children?.[1];
    const targets = [...new Set([
      element, header, brandBlock, brandLogo, titleBlock, badge, badgeText, totalsGrid,
      clientBlock, totalsCard, ...sheetChildren, ...tables, ...tableCells
    ].filter(Boolean))];
    const originalStyles = targets.map((node) => node.getAttribute('style'));

    try {
      if (isIOS) {
        // Adapter la feuille à la largeur imprimable A4 :
        // Largeur fixée à 730 px pour le rendu PDF iOS.
        // 896 px dépassait la zone imprimable et coupait le bord droit sur iOS.
        element.style.width = '730px';
        element.style.minWidth = '730px';
        element.style.maxWidth = '730px';
        element.style.boxSizing = 'border-box';
        element.style.padding = '20px';
        element.style.boxShadow = 'none';
        // Compacter verticalement la feuille iOS pour éviter une seconde page
        // sans réduire la largeur ni modifier le rendu PDF Android.
        sheetChildren.forEach((child, index) => {
          if (index > 0) child.style.marginTop = '12px';
        });
        if (header) {
          Object.assign(header.style, {
            display: 'flex', flexDirection: 'row', alignItems: 'flex-start',
            justifyContent: 'space-between', gap: '16px', width: '100%',
            paddingBottom: '10px'
          });
        }
        if (clientBlock) Object.assign(clientBlock.style, {
          padding: '8px', lineHeight: '1.1'
        });
        // Reproduire explicitement l'en-tête Android sur iOS :
        // bloc entreprise à gauche, bloc document aligné à droite,
        // sans dépendre des classes responsive ou des pseudo-éléments CSS.
        if (brandBlock) Object.assign(brandBlock.style, {
          display: 'flex', flexDirection: 'row', alignItems: 'flex-start',
          gap: '16px', flex: '1 1 auto', minWidth: '0'
        });
        if (brandLogo) Object.assign(brandLogo.style, {
          flex: '0 0 auto', objectFit: 'contain'
        });
        if (brandDetails) Object.assign(brandDetails.style, {
          flex: '1 1 auto', minWidth: '0'
        });
        if (titleBlock) Object.assign(titleBlock.style, {
          display: 'flex', flexDirection: 'column', alignItems: 'flex-end',
          flex: '0 0 180px', width: '180px', minWidth: '180px',
          textAlign: 'right'
        });
        // Garder les cinq colonnes dans la largeur de la feuille sur iOS.
        tables.forEach((table) => {
          Object.assign(table.style, {
            width: '100%', maxWidth: '100%', tableLayout: 'fixed'
          });
          Array.from(table.rows).forEach((row) => {
            Array.from(row.cells).forEach((cell, index) => {
              const widths = ['58%', '12%', '7%', '11.5%', '11.5%'];
              if (widths[index]) {
                cell.style.width = widths[index];
                cell.style.boxSizing = 'border-box';
                cell.style.overflowWrap = 'anywhere';
              }
              // Garder l'en-tête du tableau inchangé ; aérer uniquement
              // les cellules de données pour éviter que les lignes se mêlent.
              if (cell.tagName === 'TH') {
                // Restaurer uniquement la hauteur et la taille des titres de colonnes.
                cell.style.paddingTop = '10px';
                cell.style.paddingBottom = '10px';
                cell.style.lineHeight = '1.2';
                cell.style.fontSize = '12px';
              } else {
                // Conserver l'espacement demandé pour les lignes de données.
                cell.style.paddingTop = '5px';
                cell.style.paddingBottom = '5px';
                cell.style.lineHeight = '1.30';
                cell.style.verticalAlign = 'middle';
                cell.style.fontSize = '10px';
              }
            });
          });
        });
        // Réduire légèrement le bloc financier pour qu'il reste sur la même page.
        if (totalsCard) Object.assign(totalsCard.style, {
          padding: '10px',
          lineHeight: '1.15',
          fontSize: '10px'
        });
        // Conserver les conditions à gauche et le bloc des totaux à droite.
        if (totalsGrid) Object.assign(totalsGrid.style, {
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.15fr) minmax(0, 1fr)',
          width: '100%',
          alignItems: 'start',
          paddingTop: '8px',
          columnGap: '12px'
        });
        if (badge) Object.assign(badge.style, {
          position: 'relative', display: 'inline-flex', alignItems: 'center',
          justifyContent: 'center', alignSelf: 'flex-end',
          minWidth: '84px', minHeight: '30px', height: '30px',
          padding: '6px 12px', boxSizing: 'border-box',
          backgroundColor: '#0f172a', borderRadius: '8px',
          overflow: 'visible', textAlign: 'center'
        });
        if (badgeText) Object.assign(badgeText.style, {
          display: 'block', position: 'relative', color: '#fbbf24',
          fontWeight: '700', fontSize: '14px', lineHeight: '18px',
          letterSpacing: '0.05em', whiteSpace: 'nowrap'
        });
      } else {
        // Compacter uniquement les lignes du tableau pendant la capture PDF Android
        // pour conserver le devis sur une page malgré le FCFA affiché sous certains montants.
        tables.forEach((table) => {
          Array.from(table.rows).forEach((row) => {
            Array.from(row.cells).forEach((cell) => {
              if (cell.tagName === 'TD') {
                cell.style.paddingTop = '5px';
                cell.style.paddingBottom = '5px';
                cell.style.lineHeight = '1.30';
                cell.style.fontSize = '10px';
                cell.style.verticalAlign = 'middle';
              }
            });
          });
        });
      }

      // Centrer le logo sur le bloc des trois lignes de l'entreprise.
      // Attendre que l'image soit chargée avant de mesurer sa hauteur réelle.
      if (brandBlock && brandLogo && brandDetails) {
        if (brandLogo.complete && brandLogo.decode) {
          await brandLogo.decode().catch(() => {});
        }
        brandBlock.style.alignItems = 'flex-start';
        brandLogo.style.transform = 'none';
        const logoRect = brandLogo.getBoundingClientRect();
        const detailsRect = brandDetails.getBoundingClientRect();
        const verticalOffset =
          (detailsRect.top + detailsRect.height / 2) -
          (logoRect.top + logoRect.height / 2);
        // Le logo paraissait encore légèrement trop haut sur le PDF final :
        // appliquer 5 px supplémentaires vers le bas après le centrage calculé.
        brandLogo.style.transform = `translateY(${(verticalOffset + 5).toFixed(2)}px)`;
      }

      // Décaler légèrement à gauche le bloc DEVIS / numéro / date dans le PDF.
      if (titleBlock) titleBlock.style.transform = isIOS ? 'translateX(-5%)' : 'translateX(-6.5%)';

      const blob = await html2pdf()
        .set({
          // Marges A4 symétriques : la feuille iOS est dimensionnée pour tenir
          // dans la largeur imprimable sans rogner son bord droit.
          margin: [8, 8, 8, 8],
          filename,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: {
            scale: 2,
            useCORS: true,
            backgroundColor: '#ffffff',
            logging: false,
            // Conserver le viewport réel sur iOS : windowWidth/windowHeight
            // provoquait une capture décalée de la feuille PDF.
          },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
          pagebreak: { mode: ['css', 'legacy'], avoid: ['tr'] }
        })
        .from(element)
        .outputPdf('blob');

      return new File([blob], filename, { type: 'application/pdf' });
    } finally {
      targets.forEach((node, index) => {
        const previous = originalStyles[index];
        if (previous === null) node.removeAttribute('style');
        else node.setAttribute('style', previous);
      });
    }

  };

  // Télécharge exactement le même PDF A4 que celui utilisé pour WhatsApp.
  const handlePrintPdf = async (quote) => {
    try {
      const pdfFile = await createQuotePdf(quote);
      const objectUrl = URL.createObjectURL(pdfFile);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = pdfFile.name;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
    } catch (error) {
      console.error('Erreur de génération du PDF :', error);
      window.alert(`Impossible de créer le PDF : ${error?.message || error || "erreur inconnue"}.`);
    }
  };

  // Partage le PDF réel avec le récapitulatif WhatsApp.
  const handleWhatsAppShare = async (quote) => {
    const totals = calculateTotals(quote);
    const phoneClean = normalizeWhatsAppPhone(quote.clientPhone);
    const msg = [
      `*${profile.companyName.toUpperCase()}*`,
      `${quote.type} N° *${quote.number}*`,
      `Client : ${quote.clientName || 'Client'}`,
      `Chantier : ${quote.siteAddress || '-'}`,
      `------------------------`,
      `Fournitures : ${formatFCFA(totals.matTotal)}`,
      `Main-d'œuvre : ${formatFCFA(totals.laborTotal)}`,
      quote.enableTva ? `TVA (18%) : ${formatFCFA(totals.tvaAmount)}` : null,
      `*NET À PAYER : ${formatFCFA(totals.grandTotal)}*`,
      `Acompte démarrage (${quote.depositPercent}%) : *${formatFCFA(totals.depositAmount)}*`,
      `------------------------`,
      `Contact : ${profile.phone}`
    ].filter(Boolean).join('\n');

    try {
      const pdfFile = await createQuotePdf(quote);

      // Sur iOS/PWA, canShare({ files }) peut retourner false alors que
      // navigator.share accepte effectivement le fichier. On tente donc directement
      // le partage natif du PDF, puis on bascule en téléchargement en cas d'échec.
      if (typeof navigator.share === 'function') {
        try {
          await navigator.share({
            files: [pdfFile],
            title: `${quote.type} ${quote.number}`,
            text: msg
          });
          return;
        } catch (shareError) {
          if (shareError?.name === 'AbortError') return;
          console.warn('Partage natif du PDF indisponible, téléchargement de secours :', shareError);
        }
      }

      // Repli : télécharge le PDF, puis ouvre WhatsApp pour joindre le fichier depuis Fichiers.
      const objectUrl = URL.createObjectURL(pdfFile);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = pdfFile.name;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);

      const fallbackMessage = `${msg}\n\nLe PDF ${pdfFile.name} a été téléchargé. Joignez-le à ce message depuis WhatsApp.`;
      const url = phoneClean
        ? `https://wa.me/${phoneClean}?text=${encodeURIComponent(fallbackMessage)}`
        : `https://wa.me/?text=${encodeURIComponent(fallbackMessage)}`;
      window.location.href = url;
    } catch (error) {
      console.error('Erreur de génération du PDF :', error);
      window.alert(`Impossible de créer le PDF : ${error?.message || error || "erreur inconnue"}. Utilisez « Imprimer / Enregistrer PDF » en attendant.`);
    }
  };

  // Upload logo
  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      window.alert('Veuillez sélectionner un fichier image.');
      e.target.value = '';
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      window.alert('Le logo dépasse 2 Mo. Choisissez une image plus légère pour éviter de saturer le stockage local.');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => window.alert('Impossible de lire cette image.');
    reader.onload = () => setProfile((p) => ({ ...p, logo: reader.result }));
    reader.readAsDataURL(file);
  };

  // Export / restore a complete local backup (profile, catalogue, clients and documents).
  const handleExportBackup = () => {
    const backup = {
      app: 'DevisElecPro',
      version: 1,
      exportedAt: new Date().toISOString(),
      profile,
      catalog,
      clients,
      quotes,
      deletedQuoteIds
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `devis-elec-pro-sauvegarde-${getLocalDate()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  // En cas de conflit, exporter séparément la copie locale d'avant chargement cloud
  // et la version cloud fraîchement relue. Aucune écriture distante n'est effectuée ici.
  const handleExportConflictBundle = async () => {
    if (!user) return;
    try {
      const recoveryRaw = localStorage.getItem(`dep_cloud_recovery_${user.id}`);
      const recovery = recoveryRaw ? JSON.parse(recoveryRaw) : null;
      const { data, error } = await supabase
        .from('user_data')
        .select('data, updated_at')
        .eq('user_id', user.id)
        .maybeSingle();
      if (error) throw error;
      const bundle = {
        app: 'DevisElecPro',
        kind: 'conflict-recovery-bundle',
        version: 1,
        exportedAt: new Date().toISOString(),
        deviceLocalRecovery: recovery,
        currentDevice: { profile, catalog, clients, quotes, deletedQuoteIds },
        latestCloud: data ? { data: data.data || {}, updatedAt: data.updated_at || null } : null
      };
      const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `devis-elec-pro-conflit-${getLocalDate()}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setSyncStatus('Archive de récupération créée. Aucune donnée cloud modifiée.');
    } catch (error) {
      setSyncStatus('SYNC-003 — Export de récupération impossible : ' + (error?.message || 'erreur inconnue'));
    }
  };

  const handleLoadCloudBackupHistory = async () => {
    if (!user) return;
    setCloudBackupHistoryLoading(true);
    setCloudBackupHistoryError('');
    try {
      const { data, error } = await supabase
        .from('user_data_history')
        .select('id, data, updated_at, archived_at')
        .eq('user_id', user.id)
        .order('archived_at', { ascending: false })
        .limit(30);
      if (error) throw error;
      setCloudBackupHistory(Array.isArray(data) ? data : []);
    } catch (error) {
      setCloudBackupHistoryError('SYNC-007 — Historique cloud indisponible : ' + (error?.message || 'erreur inconnue') + '. Vérifiez que la migration de sauvegarde a été exécutée dans Supabase.');
    } finally {
      setCloudBackupHistoryLoading(false);
    }
  };

  const handleRestoreCloudBackup = async (version) => {
    if (!user || !version?.data || !syncUpdatedAtRef.current || cloudRestoreBusy) return;
    if (!window.confirm('Restaurer cette version cloud ? La version actuelle sera d’abord conservée dans l’historique. Les données actuelles seront remplacées par celles de cette version.')) return;
    setCloudRestoreBusy(true);
    setCloudBackupHistoryError('');
    try {
      const snapshot = version.data || {};
      const restoredDeletedIds = [...new Set((Array.isArray(snapshot.deletedQuoteIds) ? snapshot.deletedQuoteIds : []).map(String))];
      const payload = {
        profile: snapshot.profile && typeof snapshot.profile === 'object' ? { ...DEFAULT_PROFILE, ...snapshot.profile } : DEFAULT_PROFILE,
        catalog: Array.isArray(snapshot.catalog) ? snapshot.catalog : INITIAL_CATALOG,
        clients: Array.isArray(snapshot.clients) ? snapshot.clients : [],
        quotes: mergeQuotesById([], Array.isArray(snapshot.quotes) ? snapshot.quotes : [], restoredDeletedIds),
        deletedQuoteIds: restoredDeletedIds
      };
      const nextUpdatedAt = new Date().toISOString();
      const { data, error } = await supabase
        .from('user_data')
        .update({ data: payload, updated_at: nextUpdatedAt })
        .eq('user_id', user.id)
        .eq('updated_at', syncUpdatedAtRef.current)
        .select('updated_at')
        .maybeSingle();
      if (error) throw error;
      if (!data) throw new Error('La version cloud a changé depuis le dernier chargement. Actualisez les données avant de restaurer.');
      syncUpdatedAtRef.current = data.updated_at || nextUpdatedAt;
      syncedPayloadRef.current = payload;
      syncedPayloadSignatureRef.current = JSON.stringify(payload);
      currentPayloadRef.current = payload;
      setProfile(payload.profile);
      setCatalog(payload.catalog);
      setClients(payload.clients);
      setQuotes(payload.quotes);
      setDeletedQuoteIds(payload.deletedQuoteIds);
      setSyncConflict(false);
      setSyncStatus('Version cloud restaurée — synchronisé');
      await handleLoadCloudBackupHistory();
    } catch (error) {
      setCloudBackupHistoryError('SYNC-007 — Restauration cloud impossible : ' + (error?.message || 'erreur inconnue'));
    } finally {
      setCloudRestoreBusy(false);
    }
  };

  const handleImportBackup = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onerror = () => window.alert('SYNC-006 — Impossible de lire ce fichier de sauvegarde.');
    reader.onload = () => {
      try {
        const backup = JSON.parse(reader.result);
        if (backup?.app !== 'DevisElecPro' || !Array.isArray(backup.catalog) ||
            !Array.isArray(backup.clients) || !Array.isArray(backup.quotes) ||
            !backup.profile || typeof backup.profile !== 'object') {
          throw new Error('Format de sauvegarde invalide');
        }
        if (!window.confirm('Restaurer cette sauvegarde ? Les données actuellement présentes sur cet appareil seront remplacées.')) return;
        setProfile({ ...DEFAULT_PROFILE, ...backup.profile });
        setCatalog(backup.catalog);
        setClients(backup.clients);
        // A full restore must use the deletion list from that backup only.
        // Keeping newer local tombstones here could hide quotes present in the backup.
        const restoredDeletedIds = [...new Set(
          (Array.isArray(backup.deletedQuoteIds) ? backup.deletedQuoteIds : []).map(String)
        )];
        setDeletedQuoteIds(restoredDeletedIds);
        const restoredDeletedSet = new Set(restoredDeletedIds);
        setQuotes(backup.quotes.map(normalizeQuoteIdentity).filter((quote) => !restoredDeletedSet.has(String(quote.id))));
        setCurrentQuoteId(null);
        setActiveTab('dashboard');
        window.alert('Sauvegarde restaurée avec succès.');
      } catch {
        window.alert('SYNC-006 — Fichier de sauvegarde invalide ou incompatible. Aucune donnée n’a été modifiée.');
      } finally {
        event.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  // Nouvel article catalogue
  const [newCatItem, setNewCatItem] = useState({
    category: '1. Tableau & Protection',
    designation: '',
    unit: 'U',
    unitPrice: ''
  });

  const handleAddCatalogItem = (e) => {
    e.preventDefault();
    if (!newCatItem.designation.trim()) return;
    const item = {
      id: 'custom-' + Date.now(),
      category: newCatItem.category,
      designation: newCatItem.designation.trim(),
      unit: newCatItem.unit,
      unitPrice: Math.round(Number(newCatItem.unitPrice) || 0)
    };
    setCatalog((prev) => [item, ...prev]);
    setNewCatItem({ ...newCatItem, designation: '', unitPrice: '' });
  };

  // Gestion du répertoire clients
  const [newClient, setNewClient] = useState({ name: '', phone: '+221 ', address: '' });
  const [editingClientId, setEditingClientId] = useState(null);
  const [editingClient, setEditingClient] = useState({ name: '', phone: '', address: '' });
  const handleAddClient = (e) => {
    e.preventDefault();
    if (!newClient.name.trim()) return;
    setClients((prev) => [{ id: 'cli-' + Date.now(), ...newClient, name: newClient.name.trim() }, ...prev]);
    setNewClient({ name: '', phone: '+221 ', address: '' });
  };
  const handleStartEditClient = (client) => {
    setEditingClientId(client.id);
    setEditingClient({ name: client.name || '', phone: client.phone || '', address: client.address || '' });
  };
  const handleSaveClient = (e) => {
    e.preventDefault();
    if (!editingClientId || !editingClient.name.trim()) return;
    const previous = clients.find((client) => client.id === editingClientId);
    if (!previous) return;
    const updatedName = editingClient.name.trim();
    setClients((prev) => prev.map((client) => client.id === editingClientId
      ? { ...client, ...editingClient, name: updatedName }
      : client));
    // Conserver le lien des anciens devis avec le client après un changement de nom.
    setQuotes((prev) => prev.map((quote) =>
      quote.clientId === editingClientId || (!quote.clientId && quote.clientName === previous.name)
        ? { ...quote, clientId: editingClientId, clientName: updatedName }
        : quote
    ));
    setEditingClientId(null);
    setEditingClient({ name: '', phone: '', address: '' });
  };
  const handleCancelEditClient = () => {
    setEditingClientId(null);
    setEditingClient({ name: '', phone: '', address: '' });
  };
  const handleDeleteClient = (client) => {
    const linkedQuotes = quotes.filter((quote) =>
      quote.clientId === client.id || quote.clientName === client.name
    );
    if (linkedQuotes.length > 0) {
      window.alert('Ce client possède déjà des devis ou factures. Pour protéger son historique, sa suppression est bloquée.');
      return;
    }
    if (!window.confirm(`Supprimer définitivement le client « ${client.name} » ?`)) return;
    setClients((prev) => prev.filter((item) => item.id !== client.id));
    if (editingClientId === client.id) handleCancelEditClient();
  };

  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogCatFilter, setCatalogCatFilter] = useState('Toutes');
  const [pickerSearch, setPickerSearch] = useState('');
  const [editorMode, setEditorMode] = useState('libre');

  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!alive) return;
      if (error) setSyncStatus(`SYNC-001 — Connexion au compte impossible : ${error.message}`);
      setUser(data?.session?.user || null);
      setAuthLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
      if (!session?.user) { setDataReady(false); setSyncEnabled(false); }
    });
    return () => {
      alive = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!user) {
      setDataReady(false);
      setSyncEnabled(false);
      return;
    }
    let cancelled = false;
    setDataReady(false);
    setSyncEnabled(false);
    setSyncConflict(false);
    syncUpdatedAtRef.current = null;
    setSyncStatus('Chargement de vos données…');
    (async () => {
      const { data, error } = await supabase
        .from('user_data')
        .select('data, updated_at')
        .eq('user_id', user.id)
        .maybeSingle();
      if (cancelled) return;
      if (error) {
        setSyncStatus('SYNC-001 — Impossible de charger les données : ' + error.message);
        setDataReady(true);
        return;
      }
      if (data) {
        syncUpdatedAtRef.current = data.updated_at || null;
        const readLocal = (key) => {
          try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; }
        };
        const localSnapshot = {
          profile: readLocal('dep_profile_v2'),
          catalog: readLocal('dep_catalog_v2'),
          clients: readLocal('dep_clients_v2'),
          quotes: readLocal('dep_quotes_v2'),
          deletedQuoteIds: readLocal('dep_deleted_quote_ids_v1') || []
        };
        // Keep a recovery copy before cloud data replaces this device's local cache.
        if (Object.values(localSnapshot).some((value) => value && (!Array.isArray(value) || value.length > 0))) {
          try { localStorage.setItem(`dep_cloud_recovery_${user.id}`, JSON.stringify({ savedAt: new Date().toISOString(), data: localSnapshot })); } catch { setStorageWarning('La copie de récupération locale n’a pas pu être enregistrée : espace de stockage insuffisant.'); }
        }
        const saved = data.data || {};
        const initialCloudPayload = {
          profile: saved.profile && typeof saved.profile === 'object' ? { ...DEFAULT_PROFILE, ...saved.profile } : DEFAULT_PROFILE,
          catalog: Array.isArray(saved.catalog) ? saved.catalog : INITIAL_CATALOG,
          clients: Array.isArray(saved.clients) ? saved.clients : [],
          quotes: Array.isArray(saved.quotes) ? saved.quotes : [],
          deletedQuoteIds: Array.isArray(saved.deletedQuoteIds) ? [...new Set(saved.deletedQuoteIds.map(String))] : []
        };
        syncedPayloadRef.current = initialCloudPayload;
        syncedPayloadSignatureRef.current = JSON.stringify(initialCloudPayload);
        if (saved.profile && typeof saved.profile === 'object') setProfile({ ...DEFAULT_PROFILE, ...saved.profile });
        if (Array.isArray(saved.catalog)) {
          const priceMap = new Map(saved.catalog.map((item) => [item.id, item.unitPrice]));
          const customItems = saved.catalog.filter((item) => !INITIAL_CATALOG.some((base) => base.id === item.id));
          setCatalog([...INITIAL_CATALOG.map((item) => ({ ...item, unitPrice: priceMap.has(item.id) ? priceMap.get(item.id) : item.unitPrice })), ...customItems]);
        }
        if (Array.isArray(saved.clients)) setClients(saved.clients);
        let localQuotesWereMerged = false;
        if (Array.isArray(saved.quotes)) {
          const mergedDeletedIds = [...new Set([
            ...(Array.isArray(localSnapshot.deletedQuoteIds) ? localSnapshot.deletedQuoteIds : []),
            ...(Array.isArray(saved.deletedQuoteIds) ? saved.deletedQuoteIds : [])
          ].map(String))];
          setDeletedQuoteIds(mergedDeletedIds);
          const mergedQuotes = mergeQuotesById(localSnapshot.quotes || [], saved.quotes, mergedDeletedIds);
          setQuotes(mergedQuotes);
          localQuotesWereMerged = JSON.stringify(mergedQuotes) !== JSON.stringify(saved.quotes);
        }
        setCurrentQuoteId(null);
        setSyncStatus(localQuotesWereMerged
          ? 'Devis locaux et cloud fusionnés par numéro'
          : 'Données chargées depuis votre compte');
      } else {
        syncUpdatedAtRef.current = null;
        syncedPayloadSignatureRef.current = null;
        syncedPayloadRef.current = null;
        const previousLocalOwner = localStorage.getItem('dep_supabase_migrated_v1');
        if (previousLocalOwner && previousLocalOwner !== user.id) {
          setProfile(DEFAULT_PROFILE);
          setCatalog(INITIAL_CATALOG);
          setClients([]);
          setQuotes([]);
          setDeletedQuoteIds([]);
          setCurrentQuoteId(null);
        }
        setSyncStatus(previousLocalOwner && previousLocalOwner !== user.id
          ? 'Nouvel espace : démarrage avec des données vierges…'
          : 'Première connexion : transfert des données de cet appareil…');
      }
      localStorage.setItem('dep_supabase_migrated_v1', user.id);
      setSyncEnabled(true);
      setDataReady(true);
    })().catch((error) => {
      if (cancelled) return;
      setSyncStatus('SYNC-001 — Impossible de charger les données : ' + (error?.message || 'erreur inconnue'));
      setDataReady(true);
    });
    return () => { cancelled = true; };
  }, [user?.id, cloudLoadRetryTick]);

  useEffect(() => {
    if (!user || !dataReady || !syncEnabled || syncConflict) return undefined;
    const payload = { profile, catalog, clients, quotes, deletedQuoteIds };
    const payloadSignature = JSON.stringify(payload);
    currentPayloadRef.current = payload;
    if (syncedPayloadSignatureRef.current === payloadSignature) return undefined;
    const timer = setTimeout(async () => {
      if (syncBusyRef.current) {
        setTimeout(() => setSyncRetryTick((tick) => tick + 1), 250);
        return;
      }
      syncBusyRef.current = true;
      setSyncStatus('Synchronisation…');
      const nextUpdatedAt = new Date().toISOString();
      try {
        if (syncUpdatedAtRef.current) {
          // Compare-and-swap: update only the exact cloud version this device loaded.
          const { data: updated, error } = await supabase
            .from('user_data')
            .update({ data: payload, updated_at: nextUpdatedAt })
            .eq('user_id', user.id)
            .eq('updated_at', syncUpdatedAtRef.current)
            .select('updated_at')
            .maybeSingle();
          if (error) throw error;
          if (!updated) {
            // Le CAS a échoué : relire le cloud puis tenter une fusion ligne par ligne.
            const { data: latest, error: readError } = await supabase
              .from('user_data')
              .select('data, updated_at')
              .eq('user_id', user.id)
              .maybeSingle();
            if (readError || !latest) {
              setSyncConflict(true);
              setSyncStatus('SYNC-004 — Conflit détecté : impossible de vérifier la dernière version cloud. Vos données locales sont conservées.');
              return;
            }
            const cloud = latest.data || {};
            const remotePayload = {
              profile: cloud.profile && typeof cloud.profile === 'object' ? { ...DEFAULT_PROFILE, ...cloud.profile } : DEFAULT_PROFILE,
              catalog: Array.isArray(cloud.catalog) ? cloud.catalog : INITIAL_CATALOG,
              clients: Array.isArray(cloud.clients) ? cloud.clients : [],
              quotes: Array.isArray(cloud.quotes) ? cloud.quotes : [],
              deletedQuoteIds: Array.isArray(cloud.deletedQuoteIds) ? [...new Set(cloud.deletedQuoteIds.map(String))] : []
            };
            const base = syncedPayloadRef.current;
            const merged = mergePayloadThreeWay(base, payload, remotePayload);
            if (!merged) {
              setSyncConflict(true);
              setSyncStatus('SYNC-004 — Conflit réel : une même donnée a été modifiée différemment. Vos données locales sont conservées.');
              return;
            }
            syncUpdatedAtRef.current = latest.updated_at || null;
            syncedPayloadRef.current = remotePayload;
            syncedPayloadSignatureRef.current = JSON.stringify(remotePayload);
            currentPayloadRef.current = merged;
            setProfile(merged.profile);
            setCatalog(merged.catalog);
            setClients(merged.clients);
            setDeletedQuoteIds(merged.deletedQuoteIds);
            setQuotes(merged.quotes);
            setSyncStatus('Modifications fusionnées — synchronisation en cours…');
            setSyncRetryTick((tick) => tick + 1);
            return;
          }
          syncUpdatedAtRef.current = updated.updated_at;
          syncedPayloadRef.current = payload;
          syncedPayloadSignatureRef.current = payloadSignature;
          setSyncStatus('Synchronisé');
        } else {
          const { data: inserted, error } = await supabase
            .from('user_data')
            .insert({ user_id: user.id, data: payload, updated_at: nextUpdatedAt })
            .select('updated_at')
            .maybeSingle();
          if (error) {
            if (error.code === '23505') {
              setSyncConflict(true);
              setSyncStatus('SYNC-004 — Conflit détecté : un autre appareil a initialisé le cloud. Vos données locales sont conservées.');
              return;
            }
            throw error;
          }
          syncUpdatedAtRef.current = inserted?.updated_at || nextUpdatedAt;
          syncedPayloadRef.current = payload;
          syncedPayloadSignatureRef.current = payloadSignature;
          setSyncStatus('Synchronisé');
        }
      } catch (error) {
        setSyncStatus('SYNC-002 — Échec de synchronisation : ' + (error.message || 'erreur inconnue'));
      } finally {
        syncBusyRef.current = false;
      }
    }, 700);
    return () => clearTimeout(timer);
  }, [user?.id, dataReady, syncEnabled, syncConflict, syncRetryTick, profile, catalog, clients, quotes, deletedQuoteIds]);


  // Actualise le cloud au retour au premier plan et lors du retour du réseau.
  // Une version locale modifiée n'est jamais remplacée silencieusement.
  useEffect(() => {
    if (!user?.id || !dataReady || !syncEnabled) return undefined;
    let active = true;
    let refreshBusy = false;

    const refreshCloud = async () => {
      if (!active || refreshBusy || syncBusyRef.current || document.visibilityState === 'hidden') return;
      refreshBusy = true;
      try {
        const { data, error } = await supabase
          .from('user_data')
          .select('data, updated_at')
          .eq('user_id', user.id)
          .maybeSingle();
        if (!active) return;
        if (error) throw error;
        if (!data) return;

        const remoteUpdatedAt = data.updated_at || null;
        if (remoteUpdatedAt === syncUpdatedAtRef.current) return;

        const currentPayload = currentPayloadRef.current || { profile, catalog, clients, quotes, deletedQuoteIds };
        const currentSignature = JSON.stringify(currentPayload);
        const localIsClean = syncedPayloadSignatureRef.current !== null
          && currentSignature === syncedPayloadSignatureRef.current;

        const saved = data.data || {};
        const remotePayload = {
          profile: saved.profile && typeof saved.profile === 'object' ? { ...DEFAULT_PROFILE, ...saved.profile } : DEFAULT_PROFILE,
          catalog: Array.isArray(saved.catalog) ? saved.catalog : INITIAL_CATALOG,
          clients: Array.isArray(saved.clients) ? saved.clients : [],
          deletedQuoteIds: Array.isArray(saved.deletedQuoteIds) ? [...new Set(saved.deletedQuoteIds.map(String))] : [],
          quotes: Array.isArray(saved.quotes) ? saved.quotes : []
        };
        const safeQuotes = mergeQuotesById([], remotePayload.quotes, remotePayload.deletedQuoteIds);
        remotePayload.quotes = safeQuotes;

        if (!localIsClean) {
          const base = syncedPayloadRef.current;
          const merged = mergePayloadThreeWay(base, currentPayload, remotePayload);
          if (!merged) {
            setSyncConflict(true);
            setSyncStatus('SYNC-004 — Conflit réel : une même donnée a été modifiée différemment. Vos données locales sont conservées.');
            return;
          }
          syncUpdatedAtRef.current = remoteUpdatedAt;
          syncedPayloadRef.current = remotePayload;
          syncedPayloadSignatureRef.current = JSON.stringify(remotePayload);
          currentPayloadRef.current = merged;
          setProfile(merged.profile);
          setCatalog(merged.catalog);
          setClients(merged.clients);
          setDeletedQuoteIds(merged.deletedQuoteIds);
          setQuotes(merged.quotes);
          setSyncStatus('Modifications fusionnées — synchronisation en cours…');
          setSyncRetryTick((tick) => tick + 1);
          return;
        }

        syncUpdatedAtRef.current = remoteUpdatedAt;
        syncedPayloadRef.current = remotePayload;
        syncedPayloadSignatureRef.current = JSON.stringify(remotePayload);
        currentPayloadRef.current = remotePayload;
        setProfile(remotePayload.profile);
        setCatalog(remotePayload.catalog);
        setClients(remotePayload.clients);
        setDeletedQuoteIds(remotePayload.deletedQuoteIds);
        setQuotes(remotePayload.quotes);
        setSyncStatus('Données actualisées depuis le cloud');
      } catch (error) {
        if (active) setSyncStatus('SYNC-005 — Actualisation depuis le cloud impossible : ' + (error.message || 'erreur inconnue'));
      } finally {
        refreshBusy = false;
      }
    };

    const onVisible = () => {
      if (document.visibilityState === 'visible') refreshCloud();
    };
    const onOnline = () => refreshCloud();

    // Pull-to-refresh mobile : un glissement vers le bas depuis le haut de page
    // relit le cloud sans recharger l'application ni toucher aux données locales.
    let touchStartY = null;
    let pullTriggered = false;
    const previousOverscrollBehavior = document.documentElement.style.overscrollBehaviorY;
    document.documentElement.style.overscrollBehaviorY = 'contain';

    const onTouchStart = (event) => {
      if (event.touches?.length !== 1 || window.scrollY > 0) {
        touchStartY = null;
        pullTriggered = false;
        return;
      }
      touchStartY = event.touches[0].clientY;
      pullTriggered = false;
    };
    const onTouchMove = (event) => {
      if (touchStartY === null || event.touches?.length !== 1 || window.scrollY > 0) return;
      const distance = event.touches[0].clientY - touchStartY;
      if (distance > 85) pullTriggered = true;
      if (distance < 10) pullTriggered = false;
    };
    const onTouchEnd = () => {
      const shouldRefresh = pullTriggered && touchStartY !== null;
      touchStartY = null;
      pullTriggered = false;
      if (!shouldRefresh || document.visibilityState === 'hidden') return;
      setPullRefreshing(true);
      refreshCloud().finally(() => {
        if (active) setPullRefreshing(false);
      });
    };

    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('pageshow', onVisible);
    window.addEventListener('online', onOnline);
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });

    const channel = supabase
      .channel('devis-elec-pro-user-data-' + user.id)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'user_data',
        filter: 'user_id=eq.' + user.id
      }, () => refreshCloud())
      .subscribe();

    return () => {
      active = false;
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('pageshow', onVisible);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      document.documentElement.style.overscrollBehaviorY = previousOverscrollBehavior;
      supabase.removeChannel(channel);
    };
  }, [user?.id, dataReady, syncEnabled]);

  const categories = [
    '1. Tableau & Protection',
    '2. Fils, Câbles & Conduits',
    '3. Appareillage',
    '4. Éclairage',
    '5. Gros équipements / Spécialisés'
  ];

  const filteredQuotes = quotes.filter((q) => {
    const matchesSearch =
      q.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.number.toLowerCase().includes(searchTerm.toLowerCase());
    const effectiveStatus = q.type === 'Facture' && q.status === 'Facturé' ? 'En attente' : q.status;
    const matchesStatus = statusFilter === 'Tous' || effectiveStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredCatalog = catalog.filter((item) => {
    const matchText = item.designation.toLowerCase().includes(catalogSearch.toLowerCase());
    const matchCat = catalogCatFilter === 'Toutes' || item.category === catalogCatFilter;
    return matchText && matchCat;
  });

  const totals = calculateTotals(currentQuote);

  const handleAuthSubmit = async (event) => {
    event.preventDefault();
    setAuthBusy(true);
    setAuthMessage('');
    try {
      if (authMode === 'signup') {
        const { data, error } = await supabase.auth.signUp({ email: authEmail.trim(), password: authPassword });
        if (error) throw error;
        setAuthMessage(data.session
          ? 'Compte créé. Chargement de votre espace…'
          : 'Compte créé. Vérifiez votre boîte mail pour confirmer votre adresse, puis connectez-vous.');
        if (!data.session) setAuthMode('login');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: authEmail.trim(), password: authPassword });
        if (error) throw error;
      }
    } catch (error) {
      setAuthMessage(error.message || 'Impossible de se connecter.');
    } finally {
      setAuthBusy(false);
    }
  };

  if (authLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">Connexion sécurisée à DevisÉlecPro…</div>;
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl p-7 shadow-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-amber-500 flex items-center justify-center text-slate-900"><Zap className="w-7 h-7 fill-current" /></div>
            <div><h1 className="font-extrabold text-xl text-slate-900">DevisÉlecPro</h1><p className="text-xs text-slate-500">Votre espace professionnel sécurisé</p></div>
          </div>
          <h2 className="text-lg font-bold text-slate-900 mb-1">{authMode === 'signup' ? 'Créer un compte' : 'Connexion'}</h2>
          <p className="text-sm text-slate-500 mb-5">Vos devis, clients et tarifs vous suivent sur tous vos appareils.</p>
          <form onSubmit={handleAuthSubmit} className="space-y-3">
            <div><label className="block text-xs font-semibold text-slate-700 mb-1">Adresse e-mail</label><input type="email" autoComplete="email" required value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} className="w-full px-3 py-3 rounded-xl border border-slate-200 text-sm" placeholder="vous@exemple.com" /></div>
            <div><label className="block text-xs font-semibold text-slate-700 mb-1">Mot de passe</label><input type="password" autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'} minLength={6} required value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} className="w-full px-3 py-3 rounded-xl border border-slate-200 text-sm" placeholder="6 caractères minimum" /></div>
            {authMessage && <p role="status" className="text-sm text-rose-700 bg-rose-50 rounded-xl p-3">{authMessage}</p>}
            <button disabled={authBusy} type="submit" className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-bold">{authBusy ? 'Veuillez patienter…' : authMode === 'signup' ? 'Créer mon compte' : 'Se connecter'}</button>
          </form>
          <button type="button" onClick={() => { setAuthMode(authMode === 'signup' ? 'login' : 'signup'); setAuthMessage(''); }} className="w-full mt-4 text-sm font-semibold text-slate-700 underline">{authMode === 'signup' ? 'Déjà un compte ? Se connecter' : 'Pas encore de compte ? Créer un compte'}</button>
          <p className="text-[11px] text-slate-400 text-center mt-6">Chaque compte dispose de données privées et séparées.</p>
          <div className="border-t border-slate-100 mt-5 pt-4 text-center space-y-1.5">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Conception & développement</p>
            <p className="text-sm font-semibold text-slate-700">DevisÉlecPro <span className="font-serif italic">by 𝓚𝓱𝓪𝓵𝓲𝓵 𝓒𝓲𝓼𝓼𝓮</span></p>
            <p className="text-[10px] text-slate-400">Assistance technique par OpenAI</p>
          </div>
        </div>
      </div>
    );
  }

  if (!dataReady) {
    return <div className="min-h-screen flex flex-col items-center justify-center gap-2 bg-slate-50 text-slate-700"><div className="font-bold">Préparation de votre espace…</div><div className="text-xs text-slate-500">Chargement de vos devis et clients</div></div>;
  }

  if (!syncEnabled) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md bg-white rounded-2xl border border-rose-200 p-6 shadow-sm">
          <h2 className="font-bold text-slate-900 mb-2">Synchronisation non disponible</h2>
          <p className="text-sm text-slate-600 mb-4">{syncStatus}. Vos données locales n'ont pas été remplacées. Vérifiez votre connexion, puis réessayez.</p>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setCloudLoadRetryTick((tick) => tick + 1)} className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold">Réessayer la connexion</button>
            <button onClick={() => supabase.auth.signOut()} className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold">Se déconnecter</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20 md:pb-8">
      {/* Barre supérieure */}
      <header className="no-print sticky top-0 z-30 bg-slate-900 text-white shadow-md">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="w-9 h-9 rounded-xl bg-amber-500 flex items-center justify-center text-slate-900 shadow">
              <Zap className="w-5 h-5 fill-current" />
            </div>
            <div>
              <h1 className="font-bold text-base leading-tight">DevisÉlecPro</h1>
              <p className="text-[11px] text-amber-400">Chiffrage Électrique • FCFA</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1">
            {[
              { id: 'dashboard', label: 'Accueil', icon: FileText },
              { id: 'editor', label: 'Devis', icon: Edit3 },
              { id: 'catalog', label: 'Catalogue', icon: Package },
              { id: 'clients', label: 'Clients', icon: Users },
              { id: 'profile', label: 'Profil', icon: Building2 }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
                    activeTab === tab.id
                      ? 'bg-amber-500 text-slate-950 font-semibold'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <button
            onClick={() => handleCreateNewQuote()}
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold px-3.5 py-2 rounded-xl text-sm flex items-center gap-1.5 shadow transition"
          >
            <Plus className="w-4 h-4" />
            <span>Nouveau devis</span>
          </button>
          <div className="flex items-center gap-2">
            <button onClick={() => supabase.auth.signOut()} className="text-xs px-2.5 py-2 rounded-lg border border-slate-600 text-slate-200 hover:bg-slate-800">Déconnexion</button>
          </div>
        </div>
      </header>

      {/* Navigation mobile inférieure */}
      <nav className="no-print md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 flex justify-around py-1.5 px-1 shadow-lg">
        {[
          { id: 'dashboard', label: 'Accueil', icon: FileText },
          { id: 'editor', label: 'Devis', icon: Edit3 },
          { id: 'catalog', label: 'Catalogue', icon: Package },
          { id: 'clients', label: 'Clients', icon: Users },
          { id: 'profile', label: 'Profil', icon: Building2 }
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg text-[11px] font-medium ${
                active ? 'text-amber-600 font-bold' : 'text-slate-500'
              }`}
            >
              <Icon className={`w-5 h-5 mb-0.5 ${active ? 'text-amber-500' : ''}`} />
              {tab.label}
            </button>
          );
        })}
      </nav>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {pullRefreshing && (
          <div role="status" aria-live="polite" className="mb-3 flex items-center justify-center gap-2 text-xs font-medium text-slate-500">
            <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" />
            Actualisation des données…
          </div>
        )}
        {storageWarning && (
          <div role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            <strong>Attention : </strong>{storageWarning}
          </div>
        )}
        {/* ================= TABLEAU DE BORD ================= */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="text-[11px] text-slate-500">
              <span className={syncStatus.startsWith('SYNC-') || syncStatus.startsWith('Erreur') || syncStatus.startsWith('Conflit') || syncStatus.startsWith('Synchronisation indisponible') ? 'text-rose-600' : 'text-emerald-700'}>● {syncStatus}</span>
            </div>
            {syncConflict && (
              <section role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-4 space-y-3">
                <div>
                  <h3 className="font-bold text-rose-900 text-sm">Résolution du conflit de synchronisation</h3>
                  <p className="text-xs text-rose-800 mt-1">
                    Les sauvegardes automatiques restent suspendues pour protéger vos données. Téléchargez une archive contenant
                    la copie locale de récupération, les données de cet appareil et la dernière version du cloud.
                    Aucune donnée ne sera supprimée ni remplacée pendant cette étape.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={handleExportConflictBundle}
                    className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold">
                    Télécharger les deux versions pour récupération
                  </button>
                </div>
              </section>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <p className="text-xs font-medium text-slate-500 uppercase">Devis en cours</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">
                  {quotes.filter((q) => ['Brouillon', 'Envoyé'].includes(q.status)).length}
                </p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <p className="text-xs font-medium text-slate-500 uppercase">Acceptés / Facturés</p>
                <p className="text-2xl font-bold text-emerald-600 mt-1">
                  {quotes.filter((q) => ['Accepté', 'En attente', 'Facturé', 'Partiellement payée', 'Payée'].includes(q.status)).length}
                </p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <p className="text-xs font-medium text-slate-500 uppercase">Reste à encaisser</p>
                <p className="text-xl font-bold text-rose-600 mt-1">
                  {formatFCFA(quotes.filter((q) => q.type === 'Facture').reduce((sum, q) => sum + getPaymentSummary(q).remaining, 0))}
                </p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <p className="text-xs font-medium text-slate-500 uppercase">Clients enregistrés</p>
                <p className="text-2xl font-bold text-amber-600 mt-1">{clients.length}</p>
              </div>
            </div>

            {/* Recherche et filtres */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Rechercher par client ou numéro (ex. DEV-AAAA-001)..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-amber-500"
                />
              </div>
              <div className="flex gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                {['Tous', 'Brouillon', 'Envoyé', 'Accepté', 'Refusé', 'En attente', 'Partiellement payée', 'Payée'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap ${
                      statusFilter === st
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Liste des devis */}
            <div className="space-y-3">
              {filteredQuotes.map((q) => {
                const qTot = calculateTotals(q);
                return (
                  <div
                    key={q.id}
                    className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:border-amber-400 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div
                      className="cursor-pointer flex-1"
                      onClick={() => {
                        setCurrentQuoteId(q.id);
                        setActiveTab('editor');
                      }}
                    >
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-slate-900">{q.number}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-medium">
                          {q.type === 'Facture' && q.status === 'Facturé' ? 'En attente' : q.status}
                        </span>
                        <span className="text-xs text-slate-400">{q.date}</span>
                      </div>
                      <p className="font-semibold text-slate-800 mt-1">{q.clientName || 'Client non renseigné'}</p>
                      <p className="text-xs text-slate-500">{q.siteAddress || 'Adresse du chantier non précisée'}</p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 border-t sm:border-t-0 pt-3 sm:pt-0">
                      <div className="text-left sm:text-right">
                        <p className="text-xs text-slate-400">Net à payer</p>
                        <p className="font-bold text-base text-slate-900">{formatFCFA(qTot.grandTotal)}</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          title="Modifier"
                          onClick={() => {
                            setCurrentQuoteId(q.id);
                            setActiveTab('editor');
                          }}
                          className="p-2 rounded-xl bg-slate-100 hover:bg-amber-100 text-slate-700"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          title="Aperçu PDF"
                          onClick={() => {
                            setCurrentQuoteId(q.id);
                            setActiveTab('preview');
                          }}
                          className="p-2 rounded-xl bg-slate-100 hover:bg-amber-100 text-slate-700"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                        <button
                          title="Dupliquer"
                          onClick={() => handleDuplicateQuote(q)}
                          className="p-2 rounded-xl bg-slate-100 hover:bg-amber-100 text-slate-700"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        <button
                          title="Supprimer"
                          onClick={() => {
                            if (!window.confirm(`Supprimer définitivement le devis ${q.number} de la liste ? Cette suppression sera synchronisée sur vos appareils.`)) return;
                            setDeletedQuoteIds((prev) => [...new Set([...prev, String(q.id)])]);
                            setQuotes((prev) => prev.filter((item) => item.id !== q.id));
                            if (currentQuoteId === q.id) setCurrentQuoteId(null);
                          }}
                          className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= ÉDITEUR DE DEVIS ================= */}
        {activeTab === 'editor' && currentQuote && (
          <div className="space-y-6">
            {/* En-tête devis & client */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    value={currentQuote.number}
                    onChange={(e) => updateCurrentQuote({ number: e.target.value })}
                    className="font-bold text-lg text-slate-900 border-b border-dashed border-slate-300 focus:border-amber-500 focus:outline-none w-40"
                  />
                  <select
                    value={currentQuote.status}
                    onChange={(e) => updateCurrentQuote({ status: e.target.value })}
                    disabled={currentQuote.type === 'Facture'}
                    title={currentQuote.type === 'Facture' ? 'Le statut est calculé automatiquement à partir des règlements.' : undefined}
                    className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-amber-100 text-amber-900 border-0 focus:ring-2 focus:ring-amber-500 disabled:opacity-80 disabled:cursor-not-allowed"
                  >
                    {(currentQuote.type === 'Facture'
                      ? ['En attente', 'Partiellement payée', 'Payée']
                      : ['Brouillon', 'Envoyé', 'Accepté', 'Refusé']
                    ).map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  {currentQuote.type === 'Devis' && currentQuote.status === 'Accepté' && !quotes.some((item) => item.sourceQuoteId === currentQuote.id) && (
                    <button
                      onClick={() => handleConvertToInvoice(currentQuote)}
                      className="text-xs font-semibold px-3 py-2 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                    >
                      Convertir en Facture
                    </button>
                  )}
                  <button
                    onClick={() => setActiveTab('preview')}
                    className="text-xs font-semibold px-3.5 py-2 rounded-xl bg-slate-900 text-white hover:bg-slate-800 flex items-center gap-1.5"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Voir PDF</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Client / Entreprise</label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={currentQuote.clientName}
                      onChange={(e) => updateCurrentQuote({ clientName: e.target.value })}
                      placeholder="Nom du client"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                    {clients.length > 0 && (
                      <select
                        value=""
                        onChange={(e) => {
                          const c = clients.find((item) => item.id === e.target.value);
                          if (c) {
                            updateCurrentQuote({
                              clientId: c.id,
                              clientName: c.name,
                              clientPhone: c.phone,
                              siteAddress: c.address
                            });
                          }
                        }}
                        className="px-2 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50"
                        title="Choisir un client enregistré"
                      >
                        <option value="">Carnet...</option>
                        {clients.map((c) => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Téléphone / WhatsApp</label>
                  <input
                    type="text"
                    value={currentQuote.clientPhone}
                    onChange={(e) => updateCurrentQuote({ clientPhone: e.target.value })}
                    placeholder="+221 77 000 00 00"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Adresse du chantier</label>
                  <input
                    type="text"
                    value={currentQuote.siteAddress}
                    onChange={(e) => updateCurrentQuote({ siteAddress: e.target.value })}
                    placeholder="Quartier, Ville..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Sélecteur compact Mode Libre / Assistant Pièce par Pièce */}
            <div className="grid grid-cols-2 gap-1 rounded-[1.5rem] bg-[#11172d] p-2 shadow-md w-full">
              <button
                type="button"
                onClick={() => setEditorMode('libre')}
                aria-pressed={editorMode === 'libre'}
                className={`h-[70px] min-h-[70px] rounded-[1.2rem] px-2 sm:px-3 py-2 flex items-center justify-center gap-2 sm:gap-3 text-center transition-all duration-200 ${
                  editorMode === 'libre'
                    ? 'bg-[#ff9f0a] text-slate-950 shadow-sm'
                    : 'bg-transparent text-slate-300 hover:bg-white/5'
                }`}
              >
                <Layers className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" strokeWidth={2} />
                <span className="text-sm sm:text-base font-extrabold leading-tight">
                  Mode Libre<br />(Catalogue &amp; Lignes)
                </span>
              </button>
              <button
                type="button"
                onClick={() => setEditorMode('pieces')}
                aria-pressed={editorMode === 'pieces'}
                className={`h-[70px] min-h-[70px] rounded-[1.2rem] px-2 sm:px-3 py-2 flex items-center justify-center gap-2 sm:gap-3 text-center transition-all duration-200 ${
                  editorMode === 'pieces'
                    ? 'bg-[#ff9f0a] text-slate-950 shadow-sm'
                    : 'bg-transparent text-slate-300 hover:bg-white/5'
                }`}
              >
                <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" strokeWidth={2} />
                <span className="text-sm sm:text-base font-extrabold leading-tight">
                  Assistant Pièce<br />par Pièce
                </span>
              </button>
            </div>

            {/* Assistant Pièce par Pièce */}
            {editorMode === 'pieces' && (
              <div className="bg-amber-50/70 border border-amber-200 p-5 rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">Estimation rapide par pièce</h3>
                    <p className="text-xs text-slate-600">Indiquez les points par pièce pour générer automatiquement les fils, tubes annelés, boîtes et appareillages.</p>
                  </div>
                  <button
                    onClick={() => setRooms((r) => [...r, { id: 'r-' + Date.now(), name: `Pièce ${r.length + 1}`, lights: 1, sockets: 2, ac: 0, waterHeater: 0 }])}
                    className="px-3 py-1.5 bg-white border border-amber-300 rounded-xl text-xs font-semibold text-amber-900 hover:bg-amber-100"
                  >
                    + Ajouter une pièce
                  </button>
                </div>

                <div className="space-y-2">
                  {rooms.map((room, idx) => (
                    <div key={room.id} className="bg-white p-3 rounded-xl border border-amber-200/80 grid grid-cols-2 sm:grid-cols-6 gap-2 items-center">
                      <input
                        type="text"
                        value={room.name}
                        onChange={(e) => setRooms((prev) => prev.map((r, i) => (i === idx ? { ...r, name: e.target.value } : r)))}
                        className="col-span-2 sm:col-span-2 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium"
                      />
                      <div>
                        <label className="block text-[10px] text-slate-500">Points lum.</label>
                        <input
                          type="number"
                          min="0"
                          value={room.lights}
                          onChange={(e) => setRooms((prev) => prev.map((r, i) => (i === idx ? { ...r, lights: Number(e.target.value) } : r)))}
                          className="w-full px-2 py-1 rounded-lg border border-slate-200 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-500">Prises 16A</label>
                        <input
                          type="number"
                          min="0"
                          value={room.sockets}
                          onChange={(e) => setRooms((prev) => prev.map((r, i) => (i === idx ? { ...r, sockets: Number(e.target.value) } : r)))}
                          className="w-full px-2 py-1 rounded-lg border border-slate-200 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-500">Prises Clim</label>
                        <input
                          type="number"
                          min="0"
                          value={room.ac}
                          onChange={(e) => setRooms((prev) => prev.map((r, i) => (i === idx ? { ...r, ac: Number(e.target.value) } : r)))}
                          className="w-full px-2 py-1 rounded-lg border border-slate-200 text-xs"
                        />
                      </div>
                      <div className="flex items-end gap-1">
                        <div className="flex-1">
                          <label className="block text-[10px] text-slate-500">Chauffe-eau</label>
                          <input
                            type="number"
                            min="0"
                            value={room.waterHeater}
                            onChange={(e) => setRooms((prev) => prev.map((r, i) => (i === idx ? { ...r, waterHeater: Number(e.target.value) } : r)))}
                            className="w-full px-2 py-1 rounded-lg border border-slate-200 text-xs"
                          />
                        </div>
                        <button
                          onClick={() => setRooms((prev) => prev.filter((_, i) => i !== idx))}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  onClick={applyRoomEstimation}
                  className="w-full sm:w-auto px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs shadow"
                >
                  Générer et ajouter le matériel au devis
                </button>
              </div>
            )}

            {/* Sélecteur rapide d'articles du catalogue */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h3 className="font-bold text-slate-900 text-sm">Fournitures & Matériel électrique</h3>
                <div className="flex gap-2">
                  <div className="relative flex-1 sm:w-64">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="Ajouter depuis le catalogue..."
                      value={pickerSearch}
                      onChange={(e) => setPickerSearch(e.target.value)}
                      className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <button
                    onClick={() =>
                      updateCurrentQuote((q) => ({
                        ...q,
                        lines: [
                          ...q.lines,
                          {
                            id: 'l-' + Date.now(),
                            catalogId: null,
                            category: '3. Appareillage',
                            designation: 'Article personnalisé',
                            unit: 'U',
                            qty: 1,
                            unitPrice: 0
                          }
                        ]
                      }))
                    }
                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 whitespace-nowrap"
                  >
                    + Ligne libre
                  </button>
                </div>
              </div>

              <div className="max-h-80 overflow-y-auto border border-amber-200 rounded-xl divide-y divide-slate-100 bg-amber-50/30">
                  {catalog
                    .filter((c) => c.designation.toLowerCase().includes(pickerSearch.trim().toLowerCase()))
                    .map((item) => (
                      <div
                        key={item.id}
                        onClick={() => {
                          updateCurrentQuote((q) => ({
                            ...q,
                            lines: [
                              ...q.lines,
                              {
                                id: 'l-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
                                catalogId: item.id,
                                category: item.category,
                                designation: item.designation,
                                unit: item.unit,
                                qty: 1,
                                unitPrice: item.unitPrice
                              }
                            ]
                          }));
                          setPickerSearch('');
                        }}
                        className="p-2.5 hover:bg-amber-100/70 cursor-pointer flex items-center justify-between text-xs"
                      >
                        <div>
                          <span className="font-semibold text-slate-900">{item.designation}</span>
                          <span className="ml-2 text-[11px] text-slate-500">({item.category})</span>
                        </div>
                        <span className="font-bold text-amber-700 whitespace-nowrap">
                          {formatFCFA(item.unitPrice)} / {item.unit}
                        </span>
                      </div>
                    ))}
              </div>

              {/* Lignes du devis */}
              {currentQuote.lines.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-sm border border-dashed border-slate-200 rounded-xl">
                  Aucune fourniture ajoutée. Recherchez un article ci-dessus ou utilisez l’assistant Pièce par pièce.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {currentQuote.lines.map((line) => (
                    <div
                      key={line.id}
                      className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col md:flex-row md:items-center justify-between gap-3"
                    >
                      <div className="flex-1 space-y-1.5">
                        <input
                          type="text"
                          value={line.designation}
                          onChange={(e) =>
                            updateCurrentQuote((q) => ({
                              ...q,
                              lines: q.lines.map((l) => (l.id === line.id ? { ...l, designation: e.target.value } : l))
                            }))
                          }
                          className="w-full font-semibold text-sm text-slate-900 bg-transparent border-b border-transparent focus:border-amber-500 focus:outline-none"
                        />

                        {isCableOrConduit(line) && (
                          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-[11px]">
                            <button
                              type="button"
                              onClick={() => handleToggleUnitMode(line.id, 'Rouleau (100m)')}
                              className={`px-2 py-0.5 rounded-md font-medium transition ${
                                line.unit === 'Rouleau (100m)'
                                  ? 'bg-amber-500 text-slate-950 font-semibold'
                                  : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              Rouleau (100m)
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleUnitMode(line.id, 'm')}
                              className={`px-2 py-0.5 rounded-md font-medium transition ${
                                line.unit === 'm'
                                  ? 'bg-amber-500 text-slate-950 font-semibold'
                                  : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              Mètre (m)
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                        <div className="w-20">
                          <label className="block text-[10px] text-slate-500">Qté ({line.unit})</label>
                          <input
                            type="number"
                            min="1"
                            value={line.qty}
                            onChange={(e) =>
                              updateCurrentQuote((q) => ({
                                ...q,
                                lines: q.lines.map((l) =>
                                  l.id === line.id ? { ...l, qty: Math.max(0, Number(e.target.value)) } : l
                                )
                              }))
                            }
                            className="w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold"
                          />
                        </div>

                        <div className="w-28">
                          <label className="block text-[10px] text-slate-500">P.U. (FCFA)</label>
                          <input
                            type="number"
                            min="0"
                            value={line.unitPrice}
                            onChange={(e) =>
                              updateCurrentQuote((q) => ({
                                ...q,
                                lines: q.lines.map((l) =>
                                  l.id === line.id ? { ...l, unitPrice: Math.max(0, Number(e.target.value)) } : l
                                )
                              }))
                            }
                            className="w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold"
                          />
                        </div>

                        <div className="w-28 text-right">
                          <span className="block text-[10px] text-slate-400">Total</span>
                          <span className="font-bold text-xs text-slate-900">
                            {formatFCFA(line.qty * line.unitPrice)}
                          </span>
                        </div>

                        <button
                          onClick={() =>
                            updateCurrentQuote((q) => ({
                              ...q,
                              lines: q.lines.filter((l) => l.id !== line.id)
                            }))
                          }
                          className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg"
                          title="Supprimer la ligne"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Main-d'œuvre & Récapitulatif financier */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-900 text-sm">Main-d’œuvre & Options du devis</h3>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-700">Main-d’œuvre (FCFA)</span>
                    <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={currentQuote.laborUsePercent}
                        onChange={(e) => updateCurrentQuote({ laborUsePercent: e.target.checked, showUnitPrices: e.target.checked ? false : true })}
                        className="rounded text-amber-500 focus:ring-amber-500"
                      />
                      <span>Calculer en % du matériel</span>
                    </label>
                  </div>

                  {!currentQuote.laborUsePercent ? (
                    <input
                      type="number"
                      min="0"
                      value={currentQuote.laborDirectAmount}
                      onChange={(e) => updateCurrentQuote({ laborDirectAmount: Math.max(0, Number(e.target.value)) })}
                      placeholder="Montant direct de la main-d'œuvre..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-bold"
                    />
                  ) : (
                    <div className="flex items-center gap-3">
                      <input
                        type="number"
                        min="0"
                        max="200"
                        value={currentQuote.laborPercent}
                        onChange={(e) => updateCurrentQuote({ laborPercent: Math.max(0, Number(e.target.value)) })}
                        className="w-24 px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-bold"
                      />
                      <span className="text-xs text-slate-600">
                        % du matériel = <strong>{formatFCFA(totals.laborTotal)}</strong>
                      </span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Acompte démarrage (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={currentQuote.depositPercent}
                      onChange={(e) => updateCurrentQuote({ depositPercent: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div className="flex flex-col justify-center space-y-2 pt-4">
                    <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={currentQuote.enableTva}
                        onChange={(e) => updateCurrentQuote({ enableTva: e.target.checked })}
                        className="rounded text-amber-500"
                      />
                      <span>Appliquer TVA (18 %)</span>
                    </label>
                    <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={currentQuote.showUnitPrices}
                        onChange={(e) => updateCurrentQuote({ showUnitPrices: e.target.checked })}
                        className="rounded text-amber-500"
                      />
                      <span>Afficher prix unitaires au client</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900 text-white p-5 rounded-2xl shadow-sm flex flex-col justify-between space-y-4">
                <div className="space-y-2.5 text-sm">
                  <div className="flex justify-between text-slate-300">
                    <span>Sous-total Fournitures</span>
                    <span className="font-semibold text-white">{formatFCFA(totals.matTotal)}</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Sous-total Main-d’œuvre</span>
                    <span className="font-semibold text-white">{formatFCFA(totals.laborTotal)}</span>
                  </div>
                  {currentQuote.enableTva && (
                    <div className="flex justify-between text-slate-300">
                      <span>TVA (18 %)</span>
                      <span className="font-semibold text-white">{formatFCFA(totals.tvaAmount)}</span>
                    </div>
                  )}
                  <div className="border-t border-slate-700 pt-3 flex justify-between items-center">
                    <span className="font-bold text-base">NET À PAYER</span>
                    <span className="font-extrabold text-xl text-amber-400">{formatFCFA(totals.grandTotal)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-amber-300/90 pt-1">
                    <span>Avance / Acompte ({currentQuote.depositPercent} %)</span>
                    <span className="font-bold">{formatFCFA(totals.depositAmount)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <button
                    onClick={() => setActiveTab('preview')}
                    className="py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Aperçu PDF</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('preview')}
                    className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>Préparer PDF WhatsApp</span>
                  </button>
                </div>
              </div>
            </div>

            {currentQuote.type === 'Facture' && (() => {
              const paymentSummary = getPaymentSummary(currentQuote);
              return (
                <section className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">Suivi des règlements</h3>
                      <p className="text-xs text-slate-500 mt-1">Enregistrez chaque paiement reçu pour cette facture.</p>
                    </div>
                    <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${paymentSummary.remaining === 0 ? 'bg-emerald-100 text-emerald-800' : paymentSummary.paid > 0 ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'}`}>
                      {paymentSummary.remaining === 0 ? 'Réglée' : paymentSummary.paid > 0 ? 'Paiement partiel' : 'En attente'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="rounded-xl bg-slate-50 p-3"><p className="text-[11px] text-slate-500">Montant facture</p><p className="font-bold text-slate-900">{formatFCFA(paymentSummary.total)}</p></div>
                    <div className="rounded-xl bg-emerald-50 p-3"><p className="text-[11px] text-emerald-700">Déjà encaissé</p><p className="font-bold text-emerald-800">{formatFCFA(paymentSummary.paid)}</p></div>
                    <div className="rounded-xl bg-rose-50 p-3"><p className="text-[11px] text-rose-700">Reste à payer</p><p className="font-bold text-rose-800">{formatFCFA(paymentSummary.remaining)}</p></div>
                  </div>
                  {paymentSummary.remaining > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-end">
                      <div><label className="block text-xs font-semibold text-slate-600 mb-1">Montant reçu (FCFA)</label><input type="number" min="1" max={paymentSummary.remaining} value={paymentAmount} onChange={(e) => setPaymentAmount(e.target.value)} placeholder="Ex. 50000" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" /></div>
                      <div><label className="block text-xs font-semibold text-slate-600 mb-1">Mode de paiement</label><select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm">{['Espèces', 'Wave', 'Orange Money', 'Virement', 'Chèque', 'Autre'].map((method) => <option key={method} value={method}>{method}</option>)}</select></div>
                      <div><label className="block text-xs font-semibold text-slate-600 mb-1">Note (facultatif)</label><input type="text" value={paymentNote} onChange={(e) => setPaymentNote(e.target.value)} placeholder="Référence / remarque" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" /></div>
                      <button type="button" onClick={handleAddPayment} className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500">Enregistrer le paiement</button>
                    </div>
                  )}
                  {paymentSummary.payments.length > 0 && <div className="space-y-2"><h4 className="text-xs font-bold text-slate-700">Historique des paiements</h4>{paymentSummary.payments.map((payment) => <div key={payment.id} className="flex flex-wrap justify-between gap-2 border-t border-slate-100 pt-2 text-xs"><span className="text-slate-600">{payment.date} · {payment.method}{payment.note ? ` · ${payment.note}` : ''}</span><strong className="text-emerald-700">{formatFCFA(payment.amount)}</strong></div>)}</div>}
                </section>
              );
            })()}
          </div>
        )}

        {/* ================= APERÇU PDF / IMPRESSION ================= */}
        {activeTab === 'preview' && currentQuote && (
          <div className="space-y-4">
            <div className="no-print flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <button
                onClick={() => setActiveTab('editor')}
                className="text-xs font-semibold px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800"
              >
                ← Retour à l’éditeur
              </button>
              <div className="flex gap-2">
                <button
                  onClick={() => handleWhatsAppShare(currentQuote)}
                  className="text-xs font-bold px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-1.5"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Partager sur WhatsApp</span>
                </button>
                <button
                  onClick={() => handlePrintPdf(currentQuote)}
                  className="text-xs font-bold px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center gap-1.5 shadow"
                >
                  <Printer className="w-4 h-4" />
                  <span>Télécharger / Imprimer PDF</span>
                </button>
              </div>
            </div>

            {/* Feuille A4 */}
            <div id="quote-pdf-sheet" className="bg-white p-6 sm:p-10 rounded-2xl border border-slate-200 shadow-sm max-w-4xl mx-auto space-y-6">
              {/* En-tête document */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-6 border-b-2 border-slate-900 pb-6">
                <div className="flex items-start gap-4">
                  {profile.logo ? (
                    <img src={profile.logo} alt="Logo" className="w-16 h-16 object-contain rounded-lg border border-slate-200" />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-amber-500 flex items-center justify-center text-slate-950 shrink-0">
                      <Zap className="w-8 h-8 fill-current" />
                    </div>
                  )}
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-900">{profile.companyName}</h2>
                    <p className="text-xs text-slate-600 mt-0.5">{profile.address}</p>
                    <p className="text-xs text-slate-600">Tél / WhatsApp : {profile.phone}</p>
                    {(profile.ninea || profile.rc) && (
                      <p className="text-[11px] text-slate-500 mt-1">
                        {profile.ninea && `NINEA : ${profile.ninea} `}
                        {profile.rc && `• RC : ${profile.rc}`}
                      </p>
                    )}
                  </div>
                </div>

                <div className="sm:text-right">
                  <span className="relative inline-block isolate px-3 py-1 text-center before:content-[''] before:absolute before:top-[20%] before:bottom-0 before:left-0 before:right-0 before:rounded-lg before:bg-slate-900">
                    <span className="relative z-10 text-amber-400 font-bold text-sm uppercase tracking-wide">
                      {currentQuote.type}
                    </span>
                  </span>
                  <p className="font-bold text-base text-slate-900 mt-1">{currentQuote.number}</p>
                  <p className="text-xs text-slate-500">Date : {currentQuote.date}</p>
                </div>
              </div>

              {/* Encadré Client */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <p className="text-[11px] font-bold uppercase text-slate-400">Client & Chantier</p>
                <p className="font-bold text-sm text-slate-900 mt-0.5">{currentQuote.clientName || 'Client'}</p>
                <p className="text-xs text-slate-600">{currentQuote.siteAddress}</p>
                <p className="text-xs text-slate-600">Tél : {currentQuote.clientPhone}</p>
              </div>
              {/* Tableau des fournitures */}
              {currentQuote.showUnitPrices ? (
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-900 text-white">
                      <th className="py-2.5 px-3 rounded-tl-lg">Désignation</th>
                      <th className="py-2.5 px-2 text-center">Unité</th>
                      <th className="py-2.5 px-2 text-center">Qté</th>
                      <th className="py-2.5 px-3 text-right">P.U.</th>
                      <th className="py-2.5 px-3 text-right rounded-tr-lg">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200" style={{ lineHeight: '1.30' }}>
                    {currentQuote.lines.map((line) => (
                      <tr key={line.id}>
                        <td className="py-2.5 px-3 font-medium text-slate-800">{line.designation}</td>
                        <td className="py-2.5 px-2 text-center text-slate-600">{line.unit}</td>
                        <td className="py-2.5 px-2 text-center font-semibold">{line.qty}</td>
                        <td className="py-2.5 px-3 text-right text-slate-600">
                          {isAndroid ? (
                            <span style={{ display: 'inline-table', width: 'auto', verticalAlign: 'top', textAlign: 'right', whiteSpace: 'nowrap', lineHeight: '1.1' }}>
                              <span style={{ display: 'table-row' }}><span style={{ display: 'table-cell', textAlign: 'right' }}>{formatFCFA(line.unitPrice).replace(' FCFA', '')}</span></span>
                              <span style={{ display: 'table-row' }}><span style={{ display: 'table-cell', textAlign: 'right' }}>FCFA</span></span>
                            </span>
                          ) : (
                            /tube annelé.*16|boîte d'encastrement|disjoncteur/i.test(line.designation || '') ? (
                              <span style={{ display: 'inline-block', width: '100%', textAlign: 'right', verticalAlign: 'top', whiteSpace: 'nowrap', lineHeight: '1.1' }}>
                                <span style={{ display: 'block', textAlign: 'right' }}>{formatFCFA(line.unitPrice).replace(' FCFA', '')}</span>
                                <span style={{ display: 'block', textAlign: 'right' }}>FCFA</span>
                              </span>
                            ) : formatFCFA(line.unitPrice)
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-right font-bold text-slate-900">
                          {isAndroid ? (
                            <span style={{ display: 'inline-table', width: 'auto', verticalAlign: 'top', textAlign: 'right', whiteSpace: 'nowrap', lineHeight: '1.1' }}>
                              <span style={{ display: 'table-row' }}><span style={{ display: 'table-cell', textAlign: 'right' }}>{formatFCFA(line.qty * line.unitPrice).replace(' FCFA', '')}</span></span>
                              <span style={{ display: 'table-row' }}><span style={{ display: 'table-cell', textAlign: 'right' }}>FCFA</span></span>
                            </span>
                          ) : (
                            /tube annelé.*16|boîte d'encastrement|disjoncteur/i.test(line.designation || '') ? (
                              <span style={{ display: 'inline-block', width: '100%', textAlign: 'right', verticalAlign: 'top', whiteSpace: 'nowrap', lineHeight: '1.1' }}>
                                <span style={{ display: 'block', textAlign: 'right' }}>{formatFCFA(line.qty * line.unitPrice).replace(' FCFA', '')}</span>
                                <span style={{ display: 'block', textAlign: 'right' }}>FCFA</span>
                              </span>
                            ) : formatFCFA(line.qty * line.unitPrice)
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                /* Mode Forfait global par lot */
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-900 text-white">
                      <th className="py-2.5 px-3 rounded-tl-lg">Lot / Désignation des fournitures</th>
                      <th className="py-2.5 px-3 text-right rounded-tr-lg">Forfait Lot</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {categories.map((cat) => {
                      const catLines = currentQuote.lines.filter((l) => l.category === cat);
                      if (catLines.length === 0) return null;
                      const catTotal = catLines.reduce((s, l) => s + l.qty * l.unitPrice, 0);
                      return (
                        <tr key={cat}>
                          <td className="py-3 px-3">
                            <p className="font-bold text-slate-900">{cat}</p>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              {catLines.map((l) => `${l.designation} (${l.qty} ${l.unit})`).join(' • ')}
                            </p>
                          </td>
                          <td className="py-3 px-3 text-right font-bold text-slate-900 whitespace-nowrap">
                            {formatFCFA(catTotal)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}

              {/* Totaux et signatures */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-200">
                <div className="space-y-3 text-xs text-slate-600">
                  <div>
                    <p className="font-bold text-slate-800">Conditions de règlement :</p>
                    <p>{profile.paymentTerms}</p>
                  </div>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Total Fournitures :</span>
                    <span className="font-bold text-slate-900">{formatFCFA(totals.matTotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Main-d’œuvre :</span>
                    <span className="font-bold text-slate-900">{formatFCFA(totals.laborTotal)}</span>
                  </div>
                  {currentQuote.enableTva && (
                    <div className="flex justify-between">
                      <span className="text-slate-600">TVA (18 %) :</span>
                      <span className="font-bold text-slate-900">{formatFCFA(totals.tvaAmount)}</span>
                    </div>
                  )}
                  <div className="border-t border-slate-300 pt-2 flex justify-between text-sm font-extrabold text-slate-900">
                    <span>NET À PAYER :</span>
                    <span>{formatFCFA(totals.grandTotal)}</span>
                  </div>
                  <div className="flex justify-between text-amber-800 font-semibold pt-1">
                    <span>Acompte démarrage ({currentQuote.depositPercent} %) :</span>
                    <span>{formatFCFA(totals.depositAmount)}</span>
                  </div>
                  {currentQuote.type === 'Facture' && (() => {
                    const paymentSummary = getPaymentSummary(currentQuote);
                    return (
                      <>
                        <div className="flex justify-between text-emerald-700 pt-1">
                          <span>Total encaissé :</span>
                          <strong>{formatFCFA(paymentSummary.paid)}</strong>
                        </div>
                        <div className="flex justify-between font-bold text-rose-700">
                          <span>Reste à payer :</span>
                          <strong>{formatFCFA(paymentSummary.remaining)}</strong>
                        </div>
                        {paymentSummary.payments.length > 0 && (
                          <div className="border-t border-slate-200 pt-2 mt-2">
                            <p className="font-bold text-slate-700 mb-1">Règlements enregistrés :</p>
                            {paymentSummary.payments.map((payment) => (
                              <p key={payment.id} className="flex justify-between gap-2 text-[10px] text-slate-600">
                                <span>{payment.date} · {payment.method}{payment.note ? ` · ${payment.note}` : ''}</span>
                                <span>{formatFCFA(payment.amount)}</span>
                              </p>
                            ))}
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= CATALOGUE MATÉRIEL ================= */}
        {activeTab === 'catalog' && (
          <div className="space-y-6">
            <form onSubmit={handleAddCatalogItem} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <h3 className="font-bold text-slate-900 text-sm">Ajouter un article personnalisé au catalogue</h3>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                <select
                  value={newCatItem.category}
                  onChange={(e) => setNewCatItem({ ...newCatItem, category: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Désignation de l'article..."
                  value={newCatItem.designation}
                  onChange={(e) => setNewCatItem({ ...newCatItem, designation: e.target.value })}
                  className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  required
                />
                <select
                  value={newCatItem.unit}
                  onChange={(e) => setNewCatItem({ ...newCatItem, unit: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                >
                  {['U', 'Rouleau (100m)', 'm', 'Ens', 'Boîte'].map((u) => (
                    <option key={u} value={u}>{u}</option>
                  ))}
                </select>
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="Prix FCFA"
                    value={newCatItem.unitPrice}
                    onChange={(e) => setNewCatItem({ ...newCatItem, unitPrice: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                    required
                  />
                  <button type="submit" className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs">
                    Ajouter
                  </button>
                </div>
              </div>
            </form>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Rechercher dans le catalogue (tube annelé, niche, câble, disjoncteur...)..."
                    value={catalogSearch}
                    onChange={(e) => setCatalogSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
                <select
                  value={catalogCatFilter}
                  onChange={(e) => setCatalogCatFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                >
                  <option value="Toutes">Toutes les catégories ({catalog.length})</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="divide-y divide-slate-100">
                {filteredCatalog.map((item) => (
                  <div key={item.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-sm text-slate-900">{item.designation}</p>
                      <p className="text-[11px] text-slate-500">{item.category} • Unité : {item.unit}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400">Tarif :</span>
                      <input
                        type="number"
                        value={item.unitPrice}
                        onChange={(e) => {
                          const val = Math.max(0, Number(e.target.value));
                          setCatalog((prev) => prev.map((c) => (c.id === item.id ? { ...c, unitPrice: val } : c)));
                        }}
                        className="w-28 px-2.5 py-1.5 rounded-lg border border-slate-200 text-right font-bold text-xs focus:border-amber-500 focus:outline-none"
                      />
                      <span className="text-xs font-semibold text-slate-600">FCFA</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================= RÉPERTOIRE CLIENTS ================= */}
        {activeTab === 'clients' && (
          <div className="space-y-6">
            <form onSubmit={handleAddClient} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <h3 className="font-bold text-slate-900 text-sm">Enregistrer un nouveau client</h3>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  type="text"
                  placeholder="Nom ou Entreprise"
                  value={newClient.name}
                  onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  required
                />
                <input
                  type="text"
                  placeholder="Téléphone (+221...)"
                  value={newClient.phone}
                  onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
                <input
                  type="text"
                  placeholder="Adresse / Quartier"
                  value={newClient.address}
                  onChange={(e) => setNewClient({ ...newClient, address: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
                <button type="submit" className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs">
                  Enregistrer le client
                </button>
              </div>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {clients.map((cli) => {
                const clientQuotes = quotes.filter((q) => q.clientName === cli.name || q.clientId === cli.id);
                return (
                  <div key={cli.id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                    {editingClientId === cli.id ? (
                      <form onSubmit={handleSaveClient} className="space-y-3">
                        <h4 className="font-bold text-slate-900 text-sm">Modifier le client</h4>
                        <input
                          type="text"
                          value={editingClient.name}
                          onChange={(e) => setEditingClient((prev) => ({ ...prev, name: e.target.value }))}
                          placeholder="Nom ou entreprise"
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                          required
                        />
                        <input
                          type="text"
                          value={editingClient.phone}
                          onChange={(e) => setEditingClient((prev) => ({ ...prev, phone: e.target.value }))}
                          placeholder="Téléphone"
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                        />
                        <input
                          type="text"
                          value={editingClient.address}
                          onChange={(e) => setEditingClient((prev) => ({ ...prev, address: e.target.value }))}
                          placeholder="Adresse / Quartier"
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                        />
                        <div className="flex gap-2">
                          <button type="submit" className="px-3 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold">Enregistrer</button>
                          <button type="button" onClick={handleCancelEditClient} className="px-3 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold">Annuler</button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <div className="flex justify-between items-start gap-3">
                          <div className="min-w-0">
                            <h4 className="font-bold text-slate-900">{cli.name}</h4>
                            <p className="text-xs text-slate-600">{cli.phone}</p>
                            <p className="text-xs text-slate-500">{cli.address}</p>
                          </div>
                          <div className="flex flex-wrap gap-2 justify-end shrink-0">
                            <button
                              type="button"
                              onClick={() => handleStartEditClient(cli)}
                              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                            >
                              Modifier
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteClient(cli)}
                              disabled={clientQuotes.length > 0}
                              title={clientQuotes.length > 0 ? "Suppression impossible : historique de devis/factures" : "Supprimer ce client"}
                              className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                              Supprimer
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCreateNewQuote(cli)}
                              className="px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-semibold"
                            >
                              + Devis
                            </button>
                          </div>
                        </div>
                        <div className="border-t border-slate-100 pt-2 text-xs text-slate-500">
                          Historique : <strong>{clientQuotes.length}</strong> document(s)
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= PROFIL ENTREPRISE ================= */}
        {activeTab === 'profile' && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm max-w-2xl mx-auto space-y-5">
            <h3 className="font-bold text-slate-900 text-base">Informations professionnelles de l’artisan</h3>
            {user?.email && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Compte connecté</p>
                <p className="mt-1 text-sm font-medium text-slate-800 break-all">{user.email}</p>
              </div>
            )}

            <div className="flex items-center gap-4">
              {profile.logo ? (
                <div className="relative">
                  <img src={profile.logo} alt="Logo entreprise" className="w-20 h-20 object-contain rounded-xl border border-slate-200" />
                  <button
                    onClick={() => setProfile({ ...profile, logo: '' })}
                    className="absolute -top-2 -right-2 bg-rose-500 text-white rounded-full p-1"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <div className="w-20 h-20 rounded-xl bg-slate-100 border border-dashed border-slate-300 flex items-center justify-center text-slate-400 text-xs text-center p-2">
                  Aucun logo
                </div>
              )}
              <div>
                <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800">
                  <Upload className="w-4 h-4" />
                  <span>Importer un logo (Galerie / Photo)</span>
                  <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                </label>
                <p className="text-[11px] text-slate-500 mt-1">Stocké localement pour l’impression PDF hors-ligne.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nom de l’entreprise / Artisan</label>
                <input
                  type="text"
                  value={profile.companyName}
                  onChange={(e) => setProfile({ ...profile, companyName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Téléphone / WhatsApp (+221)</label>
                <input
                  type="text"
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Adresse / Quartier / Ville</label>
                <input
                  type="text"
                  value={profile.address}
                  onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">NINEA (optionnel)</label>
                <input
                  type="text"
                  value={profile.ninea}
                  onChange={(e) => setProfile({ ...profile, ninea: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Registre de Commerce RC (optionnel)</label>
                <input
                  type="text"
                  value={profile.rc}
                  onChange={(e) => setProfile({ ...profile, rc: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Conditions de paiement par défaut</label>
                <textarea
                  rows="2"
                  value={profile.paymentTerms}
                  onChange={(e) => setProfile({ ...profile, paymentTerms: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
            </div>

            <div className="border-t border-slate-200 pt-5 space-y-3">
              <div>
                <h4 className="font-bold text-slate-900 text-sm">Test des erreurs de synchronisation</h4>
                <p className="text-xs text-slate-500 mt-1">Simulation visuelle uniquement : aucun appel Supabase, aucune modification de vos données et aucune vraie erreur ne sont déclenchés.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  ['SYNC-001', 'Connexion / chargement cloud'],
                  ['SYNC-002', 'Échec de synchronisation'],
                  ['SYNC-003', 'Export de récupération'],
                  ['SYNC-004', 'Conflit de données'],
                  ['SYNC-005', 'Actualisation cloud'],
                  ['SYNC-006', 'Lecture / import de sauvegarde'],
                  ['SYNC-007', 'Historique / restauration cloud']
                ].map(([code, label]) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setSyncTestCode(code)}
                    className={`px-3 py-2 rounded-xl border text-left text-xs font-semibold ${syncTestCode === code ? 'border-rose-400 bg-rose-50 text-rose-800' : 'border-slate-200 bg-white text-slate-700'}`}
                  >
                    <span className="block">{code}</span>
                    <span className="block mt-0.5 font-normal">{label}</span>
                  </button>
                ))}
              </div>
              {syncTestCode && (
                <div role="status" className="rounded-xl border border-rose-200 bg-rose-50 p-3 space-y-2">
                  <p className="text-xs font-bold text-rose-800">SIMULATION — {syncTestCode}</p>
                  <p className="text-xs text-rose-700">
                    {{
                      'SYNC-001': 'Connexion au compte ou chargement des données impossible.',
                      'SYNC-002': 'Échec de synchronisation des modifications.',
                      'SYNC-003': 'Export de récupération impossible.',
                      'SYNC-004': 'Conflit de données détecté entre plusieurs versions.',
                      'SYNC-005': 'Actualisation des données depuis le cloud impossible.',
                      'SYNC-006': 'Lecture ou import de la sauvegarde impossible.',
                      'SYNC-007': 'Historique ou restauration des versions cloud impossible.'
                    }[syncTestCode]}
                  </p>
                  <button type="button" onClick={() => setSyncTestCode('')} className="px-3 py-1.5 rounded-lg bg-white border border-rose-200 text-rose-800 text-xs font-semibold">
                    Réinitialiser le test
                  </button>
                </div>
              )}
            </div>

            <div className="border-t border-slate-200 pt-5 space-y-3">
              <div>
                <h4 className="font-bold text-slate-900 text-sm">Sauvegarde des données</h4>
                <p className="text-xs text-slate-500 mt-1">Les données sont conservées sur cet appareil. Exportez régulièrement une copie pour éviter toute perte en cas de changement de téléphone ou de navigateur.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={handleExportBackup} className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800">
                  Exporter une sauvegarde
                </button>
                <label className="cursor-pointer px-4 py-2 rounded-xl bg-amber-100 text-amber-900 text-xs font-semibold hover:bg-amber-200">
                  Restaurer une sauvegarde
                  <input type="file" accept="application/json,.json" onChange={handleImportBackup} className="hidden" />
                </label>
              </div>
              <div className="mt-4 rounded-xl border border-slate-200 p-3 space-y-3">
                <div>
                  <h5 className="font-semibold text-slate-800 text-xs">Historique des sauvegardes cloud</h5>
                  <p className="text-[11px] text-slate-500 mt-1">Jusqu’à 30 versions précédentes sont conservées automatiquement lors des modifications synchronisées. Une restauration archive d’abord la version actuelle.</p>
                </div>
                <button type="button" onClick={handleLoadCloudBackupHistory} disabled={!user || cloudBackupHistoryLoading}
                  className="px-3 py-2 rounded-lg bg-slate-100 text-slate-800 text-xs font-semibold disabled:opacity-50">
                  {cloudBackupHistoryLoading ? 'Chargement…' : 'Afficher l’historique cloud'}
                </button>
                {cloudBackupHistoryError && <p role="alert" className="text-xs text-rose-700">{cloudBackupHistoryError}</p>}
                {cloudBackupHistory.length > 0 && (
                  <div className="space-y-2">
                    {cloudBackupHistory.map((version) => {
                      const versionQuotes = Array.isArray(version.data?.quotes) ? version.data.quotes : [];
                      const versionDate = new Date(version.archived_at || version.updated_at);
                      return (
                        <div key={version.id} className="rounded-lg bg-slate-50 border border-slate-200 p-3 space-y-2">
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                            <div>
                              <p className="text-xs font-semibold text-slate-800">Version du {versionDate.toLocaleString('fr-FR')}</p>
                              <p className="text-[10px] text-slate-500">
                                {versionQuotes.length} document(s) — {versionQuotes.filter((quote) => quote.type !== 'Facture').length} devis et {versionQuotes.filter((quote) => quote.type === 'Facture').length} facture(s)
                              </p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <button type="button"
                                onClick={() => setCloudBackupPreview((current) => current?.id === version.id ? null : version)}
                                className="px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-semibold">
                                {cloudBackupPreview?.id === version.id ? 'Fermer l’aperçu' : 'Prévisualiser'}
                              </button>
                              <button type="button" onClick={() => handleRestoreCloudBackup(version)} disabled={cloudRestoreBusy || !syncEnabled || syncConflict}
                                className="px-3 py-2 rounded-lg bg-amber-100 text-amber-900 text-xs font-semibold disabled:opacity-50">
                                {cloudRestoreBusy ? 'Restauration…' : 'Restaurer cette version'}
                              </button>
                            </div>
                          </div>
                          {cloudBackupPreview?.id === version.id && (
                            <div className="rounded-lg border border-slate-200 bg-white p-3 space-y-3">
                              <div>
                                <p className="text-xs font-bold text-slate-800">Contenu de cette sauvegarde</p>
                                <p className="text-[10px] text-slate-500">Aucune donnée ne sera modifiée pendant la prévisualisation.</p>
                              </div>
                              {versionQuotes.length > 0 ? (
                                <div className="space-y-2">
                                  {versionQuotes.map((quote, index) => {
                                    const total = calculateTotals(quote).grandTotal;
                                    return (
                                      <div key={quote.id || quote.number || index} className="rounded-md bg-slate-50 p-2">
                                        <div className="flex flex-wrap justify-between gap-1">
                                          <p className="text-xs font-semibold text-slate-800">
                                            {quote.number || 'Document sans numéro'} — {quote.type || 'Devis'}
                                          </p>
                                          <p className="text-xs font-bold text-slate-900">{formatFCFA(total)}</p>
                                        </div>
                                        <p className="text-[11px] text-slate-600">Client : {quote.clientName || 'Non renseigné'}</p>
                                        <p className="text-[10px] text-slate-500">
                                          Date : {quote.date || 'Non renseignée'}{quote.status ? ' • Statut : ' + quote.status : ''}
                                        </p>
                                      </div>
                                    );
                                  })}
                                </div>
                              ) : (
                                <p className="text-xs text-slate-500">Aucun devis ni facture dans cette sauvegarde.</p>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
                {!cloudBackupHistoryLoading && cloudBackupHistory.length === 0 && !cloudBackupHistoryError && (
                  <p className="text-[11px] text-slate-500">Aucune version historique affichée. Chargez l’historique pour vérifier les sauvegardes disponibles.</p>
                )}
              </div>
            </div>

            <div className="border-t border-slate-200 pt-5">
              <div className="rounded-2xl bg-slate-900 text-white p-5 text-center space-y-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-400">À propos de l’application</p>
                <h4 className="text-xl font-extrabold tracking-tight">DevisÉlecPro</h4>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Conception & développement</p>
                <p className="text-base font-semibold text-amber-300">by 𝓚𝓱𝓪𝓵𝓲𝓵 𝓒𝓲𝓼𝓼𝓮</p>
                <p className="text-xs text-slate-300 pt-1">Assistance technique par OpenAI</p>
                <p className="text-[10px] text-slate-500 pt-2">© 2026 — DevisÉlecPro</p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}