export enum Gender {
  LAKI_LAKI = "LAKI_LAKI",
  PEREMPUAN = "PEREMPUAN",
}

export enum RiskStatus {
  LOW = "LOW",
  MEDIUM = "MEDIUM",
  HIGH = "HIGH",
}

export interface IJWTPayload {
  username: string;
  userId: number;
}

export interface ILoginBody {
  username: string;
  password: string;
}


