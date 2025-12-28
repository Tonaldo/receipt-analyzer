import { CognitoUserPool, CognitoUser, AuthenticationDetails, CognitoUserSession, CognitoUserAttribute } from 'amazon-cognito-identity-js';

const poolData = {
    UserPoolId: import.meta.env.VITE_COGNITO_USER_POOL_ID,
    ClientId: import.meta.env.VITE_COGNITO_CLIENT_ID,
};

export const userPool = new CognitoUserPool(poolData);

export async function signUp(email: string, password: string, name: string): Promise<void> {
    const attributes = [
        new CognitoUserAttribute({ Name: 'name', Value: name })
    ];

    return new Promise((resolve, reject) => {
        userPool.signUp(email, password, attributes, [], (err, result) => {
            if (err) reject(err);
            else resolve();
        });
    });
}

export async function signIn(email: string, password: string): Promise<void> {
    return new Promise((resolve, reject) => {
        const authenticationDetails = new AuthenticationDetails({
            Username: email,
            Password: password,
        });

        const cognitoUser = new CognitoUser({
            Username: email,
            Pool: userPool,
        });

        cognitoUser.authenticateUser(authenticationDetails, {
            onSuccess: (session) => {
                resolve();
            },
            onFailure: (err) => {
                reject(err);
            },
        });
    });
}

export async function getCurrentUser(): Promise<CognitoUser | null> {
    return new Promise((resolve) => {
        const user = userPool.getCurrentUser();
        if (!user) {
            resolve(null);
            return;
        }
        user.getSession((err: Error | null, session: CognitoUserSession | null) => {
            if (err || !session || !session.isValid()) {
                resolve(null);
            } else {
                resolve(user);
            }
        });
    });
}

export async function getIdToken(): Promise<string | null> {
    const user = await getCurrentUser();
    if (!user) return null;

    return new Promise((resolve) => {
        user.getSession((err: Error | null, session: CognitoUserSession | null) => {
            if (err || !session || !session.isValid()) {
                resolve(null);
            } else {
                resolve(session.getIdToken().getJwtToken());
            }
        });
    });
}

export function logout(): Promise<void> {
    return new Promise((resolve) => {
        const user = userPool.getCurrentUser();
        if (user) {
            user.signOut(() => {
                localStorage.removeItem('cognito_user_data');
                localStorage.removeItem('cognito_id_token');
                localStorage.removeItem('receipt-analyzer-receipts');
                localStorage.removeItem('receipt-analyzer-receipts-timestamp');
                localStorage.removeItem('receipt-analyzer-total-spent');
                resolve();
            });
        } else {
            localStorage.removeItem('cognito_user_data');
            localStorage.removeItem('cognito_id_token');
            localStorage.removeItem('receipt-analyzer-receipts');
            localStorage.removeItem('receipt-analyzer-receipts-timestamp');
            localStorage.removeItem('receipt-analyzer-total-spent');
            resolve();
        }
    });
}

export interface UserData {
    email: string;
    name?: string;
    sub: string;
}

export async function getUserAttributes(): Promise<UserData | null> {
    const user = await getCurrentUser();
    if (!user) return null;

    return new Promise((resolve, reject) => {
        user.getUserAttributes((err, attributes) => {
            if (err) {
                reject(err);
                return;
            }

            if (!attributes) {
                resolve(null);
                return;
            }

            const userData: UserData = {
                email: '',
                sub: '',
            };

            attributes.forEach((attr) => {
                if (attr.getName() === 'email') {
                    userData.email = attr.getValue();
                } else if (attr.getName() === 'name') {
                    userData.name = attr.getValue();
                } else if (attr.getName() === 'sub') {
                    userData.sub = attr.getValue();
                }
            });

            localStorage.setItem('cognito_user_data', JSON.stringify(userData));
            resolve(userData);
        });
    });
}

export function getUserDataFromStorage(): UserData | null {
    try {
        const stored = localStorage.getItem('cognito_user_data');
        if (stored) {
            return JSON.parse(stored);
        }
    } catch (error) {
        return null;
    }
    return null;
}
