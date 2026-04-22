import { mockNeeds } from './mockData';

const DB_KEY = 'smartalloc_persistent_v1_needs';

const initializeDatabase = () => {
  const existingRecords = localStorage.getItem(DB_KEY);
  if (!existingRecords) {
    localStorage.setItem(DB_KEY, JSON.stringify(mockNeeds));
  }
};

// Initialize on first load
initializeDatabase();

// Simulates a realistic network delay to ensure the UI handles loading states properly
const networkDelay = (ms = 700) => new Promise(resolve => setTimeout(resolve, ms));

export const DatabaseAPI = {
  /**
   * Fetch all active needs from the persistent store
   */
  getNeeds: async () => {
    await networkDelay(); // Simulated server roundtrip
    const data = localStorage.getItem(DB_KEY);
    return data ? JSON.parse(data) : [];
  },

  /**
   * Save a single new need to the database
   */
  addNeed: async (newNeed) => {
    await networkDelay(500);
    const existing = JSON.parse(localStorage.getItem(DB_KEY) || '[]');
    const updatedDatabaseState = [newNeed, ...existing];
    localStorage.setItem(DB_KEY, JSON.stringify(updatedDatabaseState));
    return updatedDatabaseState;
  },

  /**
   * Update volunteer assignments in the core database
   */
  assignVolunteer: async (needId) => {
    await networkDelay(600);
    const existing = JSON.parse(localStorage.getItem(DB_KEY) || '[]');
    const updatedDatabaseState = existing.map(need => {
        if (need.id === needId) {
            return {
                ...need, 
                volunteersAssigned: need.volunteersAssigned + 1,
                status: need.volunteersAssigned + 1 >= need.volunteersNeeded ? 'fulfilled' : 'open'
            };
        }
        return need;
    });
    localStorage.setItem(DB_KEY, JSON.stringify(updatedDatabaseState));
    return updatedDatabaseState;
  }
};
