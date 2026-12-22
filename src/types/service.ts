export interface SubService {
    id: string;
    name: string;
    description?: string;
}

export interface Service {
    id: string;
    name: string;
    description: string;
    icon: string;
    subServices: SubService[];
}
