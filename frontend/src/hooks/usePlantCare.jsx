import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { INITIAL_PLANTS } from '../data/mockPlants';
import { INITIAL_PREDICTIONS } from '../data/mockPredictions';
import { INITIAL_DISEASES } from '../data/mockDiseases';
import { INITIAL_USERS } from '../data/mockUsers';
import { checkBackendHealth } from '../services/api';

const PlantCareContext = createContext(null);

export function PlantCareProvider({ children }) {
  const [plants, setPlants] = useState(INITIAL_PLANTS);
  const [predictions, setPredictions] = useState(INITIAL_PREDICTIONS);
  const [diseases, setDiseases] = useState(INITIAL_DISEASES);
  const [users] = useState(INITIAL_USERS);
  const [latestPrediction, setLatestPrediction] = useState(INITIAL_PREDICTIONS[0] ?? null);

  const [backendStatus, setBackendStatus] = useState('checking'); // 'checking' | 'online' | 'offline'
  const [backendError, setBackendError] = useState(null);

  const refreshBackendHealth = useCallback(async () => {
    setBackendStatus('checking');
    setBackendError(null);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    try {
      await checkBackendHealth(controller.signal);
      setBackendStatus('online');
    } catch (err) {
      setBackendStatus('offline');
      setBackendError(err?.message || 'Backend unreachable');
    } finally {
      clearTimeout(timeoutId);
    }
  }, []);

  useEffect(() => {
    refreshBackendHealth();
  }, [refreshBackendHealth]);

  const addPlant = useCallback((newPlant) => {
    const created = {
      id: `plant-${Date.now()}`,
      name: newPlant.name.trim(),
      species: newPlant.species,
      cultivar: newPlant.cultivar?.trim() || `${newPlant.species} Specimen`,
      location: newPlant.location?.trim() || 'Greenhouse',
      image: newPlant.image,
      dateAdded: new Date().toISOString().split('T')[0],
      scanCount: 0,
      lastPrediction: 'Not Scanned',
      lastConfidence: null,
      lastScannedAt: null,
      notes: newPlant.notes?.trim() || 'Newly registered plant ready for baseline leaf scan.',
    };
    setPlants((prev) => [created, ...prev]);
    return created;
  }, []);

  const deletePlant = useCallback((plantId) => {
    setPlants((prev) => prev.filter((p) => p.id !== plantId));
    setPredictions((prev) => prev.filter((pred) => pred.plantId !== plantId));
  }, []);

  const getPlantById = useCallback(
    (plantId) => plants.find((p) => p.id === plantId) || null,
    [plants]
  );

  const getPredictionsForPlant = useCallback(
    (plantId) =>
      predictions
        .filter((pred) => pred.plantId === plantId)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [predictions]
  );

  const recordPrediction = useCallback(({ plantId, plantName, image, result }) => {
    const nowIso = new Date().toISOString();
    const newEntry = {
      id: `pred-${Date.now()}`,
      plantId,
      plantName,
      plant: result.plant,
      disease: result.disease,
      confidence: result.confidence,
      description: result.description,
      symptoms: result.symptoms,
      prevention: result.prevention,
      image,
      createdAt: nowIso,
      is_mock: Boolean(result.is_mock),
    };

    setPredictions((prev) => [newEntry, ...prev]);
    setLatestPrediction(newEntry);

    setPlants((prev) =>
      prev.map((p) =>
        p.id === plantId
          ? {
              ...p,
              scanCount: (p.scanCount || 0) + 1,
              lastPrediction: result.disease,
              lastConfidence: result.confidence,
              lastScannedAt: nowIso,
            }
          : p
      )
    );

    return newEntry;
  }, []);

  const addDisease = useCallback((diseaseData) => {
    const newDisease = {
      id: `dis-${Date.now()}`,
      name: diseaseData.name.trim(),
      plant: diseaseData.plant.trim(),
      disease: diseaseData.disease.trim(),
      severity: diseaseData.severity,
      pathogen: diseaseData.pathogen?.trim() || 'Unspecified',
      detectionCount: Number(diseaseData.detectionCount) || 0,
      description: diseaseData.description.trim(),
      symptoms: diseaseData.symptoms,
      prevention: diseaseData.prevention,
    };
    setDiseases((prev) => [newDisease, ...prev]);
    return newDisease;
  }, []);

  const updateDisease = useCallback((id, updatedData) => {
    setDiseases((prev) =>
      prev.map((d) =>
        d.id === id
          ? {
              ...d,
              ...updatedData,
              detectionCount:
                updatedData.detectionCount !== undefined
                  ? Number(updatedData.detectionCount)
                  : d.detectionCount,
            }
          : d
      )
    );
  }, []);

  const deleteDisease = useCallback((id) => {
    setDiseases((prev) => prev.filter((d) => d.id !== id));
  }, []);

  return (
    <PlantCareContext.Provider
      value={{
        plants,
        predictions,
        diseases,
        users,
        latestPrediction,
        setLatestPrediction,
        backendStatus,
        backendError,
        refreshBackendHealth,
        addPlant,
        deletePlant,
        getPlantById,
        getPredictionsForPlant,
        recordPrediction,
        addDisease,
        updateDisease,
        deleteDisease,
      }}
    >
      {children}
    </PlantCareContext.Provider>
  );
}

export function usePlantCare() {
  const ctx = useContext(PlantCareContext);
  if (!ctx) {
    throw new Error('usePlantCare must be used inside a PlantCareProvider');
  }
  return ctx;
}
