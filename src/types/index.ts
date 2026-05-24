export interface InspectionItems {
  engine: boolean;
  brake: boolean;
  tire: boolean;
  frame: boolean;
  electric: boolean;
  exterior: boolean;
  accident: boolean;
}

export interface Inspection {
  date: string;
  garage: string;
  items: InspectionItems;
  comment: string;
  pdfUrl: string;
}

export interface Seller {
  id: string;
  nickname: string;
  profileImage: string;
  trustScore: number;
  salesCount: number;
}

export interface Listing {
  id: string;
  title: string;
  price: number;
  images: string[];
  year: number;
  mileage: number;
  displacement: number;
  color: string;
  location: string;
  category: string;
  manufacturer: string;
  model: string;
  inspected: boolean;
  inspection?: Inspection;
  accident: boolean;
  maintenance: string;
  options: string[];
  description: string;
  seller: Seller;
  createdAt: string;
  views: number;
  likes: number;
}

export type Category = '전체' | '스쿠터' | '스포츠' | '투어링' | '클래식' | '전기바이크';
