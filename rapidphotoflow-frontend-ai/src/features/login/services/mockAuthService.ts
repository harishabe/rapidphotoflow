// Mock credentials for testing when backend is not available
const MOCK_USERS = [
  {
    id: "1",
    email: "sarah.johnson@arborgold.com",
    password: "password123",
    name: "Sarah Johnson",
    role: "admin",
  },
  {
    id: "2",
    email: "john.smith@arborgold.com",
    password: "password123",
    name: "John Smith",
    role: "manager",
  },
  {
    id: "3",
    email: "demo@arborgold.com",
    password: "demo",
    name: "Demo User",
    role: "user",
  },
];

export interface MockLoginResponse {
  token: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
}

export function authenticateWithMock(
  email: string,
  password: string,
): MockLoginResponse | null {
  const user = MOCK_USERS.find(
    (u) => u.email === email && u.password === password,
  );

  if (!user) {
    return null;
  }

  // Generate a mock JWT token
  const mockToken = btoa(
    JSON.stringify({
      id: user.id,
      email: user.email,
      role: user.role,
      iat: Date.now(),
    }),
  );

  return {
    token: mockToken,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
  };
}

export function getMockUsers() {
  return MOCK_USERS.map(({ password, ...user }) => user);
}
