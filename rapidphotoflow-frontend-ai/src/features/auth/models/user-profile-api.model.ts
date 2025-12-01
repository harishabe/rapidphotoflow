export interface Role {
  roleId?: number;
  roleName?: string;
  [key: string]: any;
}

export interface Branches {
  branchId?: number;
  branchName?: string;
}
export interface UserProfileResponse {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  branches: Branches[];
  roles: (Role | string)[];
  isActive: boolean;
}

export interface UserProfileData {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  branches: Branches[];
  roles: (Role | string)[];
  isActive: boolean;
  avatar: string;
}
