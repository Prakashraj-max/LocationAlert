import { create } from 'zustand';
import { Contact } from '@/src/types';

interface ContactStore {
  contacts: Contact[];
  isLoading: boolean;
  setContacts: (contacts: Contact[]) => void;
  addContact: (contact: Contact) => void;
  updateContact: (id: string, updates: Partial<Contact>) => void;
  removeContact: (id: string) => void;
  setLoading: (loading: boolean) => void;
}

export const useContactStore = create<ContactStore>((set) => ({
  contacts: [],
  isLoading: false,
  setContacts: (contacts) => set({ contacts, isLoading: false }),
  addContact: (contact) =>
    set((state) => ({ contacts: [...state.contacts, contact] })),
  updateContact: (id, updates) =>
    set((state) => ({
      contacts: state.contacts.map((c) =>
        c.id === id ? { ...c, ...updates } : c,
      ),
    })),
  removeContact: (id) =>
    set((state) => ({
      contacts: state.contacts.filter((c) => c.id !== id),
    })),
  setLoading: (isLoading) => set({ isLoading }),
}));
