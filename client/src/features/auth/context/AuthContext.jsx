import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [accessToken, setAccessToken] = useState(null);
    // accessToken only ever lives in memory (not localStorage), so it's lost on
    // every reload. authInitializing stays true until the refresh-cookie-based
    // POST /users/refresh below has resolved (success or failure), so consumers
    // (e.g. ItemList's items fetch) can wait for the *real* token instead of
    // racing it with null on first render.
    const [authInitializing, setAuthInitializing] = useState(true);

    useEffect(() => {
        fetch(`${import.meta.env.VITE_API_URL}/users/refresh`, {
            method: 'POST',
            credentials: 'include',
        })
            .then((res) => res.json())
            .then((data) => {
                setAccessToken(data.accessToken);
            })
            .catch((err) => console.error('Error refreshing token:', err))
            .finally(() => setAuthInitializing(false));
    }, []);

    useEffect(() => {
        const fetchUser = async () => {
            const token = accessToken; // Get the token from state
            // Reset to true before each fetch (not just on initial mount) so
            // consumers can tell "still confirming the user" apart from
            // "confirmed logged out" every time accessToken changes, not just
            // once - otherwise this flips false after the very first no-token
            // tick and never reflects the real /users/me fetch that follows.
            setLoading(true);
            if (token) {
                try {
                    const response = await axios.get(`${import.meta.env.VITE_API_URL}/users/me`, {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    });
                    setUser(response.data);
                } catch (error) {
                    console.error('Error fetching user info:', error);
                }
            }
            setLoading(false);
        };

        fetchUser();
    }, [accessToken]); // Re-run when accessToken changes

    const login = async (username, password) => {
        try {
            const response = await axios.post(
                `${import.meta.env.VITE_API_URL}/users/login`,
                { username, password },
                {
                    withCredentials: true, // Ensure cookies are included in the request
                }
            );
            const token = response.data.accessToken;
            console.log('token response', response);
            alert(response.data.message); // Show the message from the server in an alert
            // localStorage.setItem('token', token);
            setAccessToken(token);
            const userResponse = await axios.get(`${import.meta.env.VITE_API_URL}/users/me`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            setUser(userResponse.data);
            setError(null);
        } catch (error) {
            console.error('Error logging in:', error);
            setError(error.message);
        }
    };

    const logout = async () => {
        try {
            await axios.post(
                `${import.meta.env.VITE_API_URL}/users/logout`,
                {},
                { withCredentials: true }
            );
        } catch (error) {
            console.error('Error logging out:', error);
        } finally {
            // clear local state even if the request failed, so the UI doesn't
            // get stuck looking logged-in on a flaky connection
            setUser(null);
            setAccessToken(null);
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                login,
                logout,
                loading,
                error,
                accessToken,
                setAccessToken,
                authInitializing,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;
