export interface User {
    id: number;
    username: string;
    email: string;
    phoneNumber: string;
}

export interface ScreeningQuestion {
    id: number;
    questionText: string;
    category: string;
    isRequired: boolean;
}

export interface TriageAlert {
    id: number;
    alertType: string;
    actionGuidance: string;
    isResolved: boolean;
}

export interface ScreeningSession {
    id: number;
    patientId: number;
    triageLevel: 'GREEN' | 'YELLOW' | 'RED';
    triageAlert?: TriageAlert;
}

export interface ScreeningAnswer {
    id?: number;
    sessionId: number;
    questionId: number;
    answerValue: string;
    isRisk: boolean;
}

export interface BabyProfile {
    id: number;
    babyName: string;
    dateOfBirth: string;
    gender: string;
    patientId: number;
}

export interface HealthMetric {
    id?: number;
    babyProfileId: number;
    metricType: string;
    value: number;
    unit: string;
    measuredAt: string;
}

export interface Vaccination {
    id?: number;
    babyProfileId: number;
    vaccineName: string;
    scheduledDate: string;
    actualDate?: string;
    status: 'SCHEDULED' | 'COMPLETED' | 'OVERDUE' | 'CANCELLED';
    patientConfirmed?: boolean;
    doctorConfirmed?: boolean;
}
