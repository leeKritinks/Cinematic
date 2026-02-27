
export interface Character {
  id: string;
  name: string;
  description: string;
  visualPrompt: string;
  imageUrl?: string;
}

export interface Background {
  id: string;
  name: string;
  description: string;
  imageUrl?: string;
}

export interface Dialogue {
  id: string;
  characterId: string;
  actId: string; // Menghubungkan dialog ke babak tertentu
  text: string;
  audioUrl?: string;
  voiceName: string; // Suara yang dipilih saat rekaman
}

export interface Act {
  id: string;
  title: string;
  description: string;
}

export interface Story {
  id: string;
  title: string;
  premise: string;
  acts: Act[];
}

export interface Project {
  id: string;
  title: string;
  story: Story;
  characters: Character[];
  backgrounds: Background[];
  videos: string[];
  dialogues: Dialogue[];
  createdAt: number;
  updatedAt?: number;
}
