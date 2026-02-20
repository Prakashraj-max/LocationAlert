export interface PhoneNumber {
  label: string;
  number: string;
  isPrimary: boolean;
}

export interface Contact {
  id: string;
  name: string;
  phoneNumbers: PhoneNumber[];
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}
