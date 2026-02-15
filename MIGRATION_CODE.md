// Add this to AuthContext.tsx loadUser() function
// This will automatically logout users with old tokens (no refresh token)

useEffect(() => {
    const loadUser = async () => {
        try {
            const token = await AsyncStorage.getItem('token');
            const refreshToken = await AsyncStorage.getItem('refreshToken');
            const userData = await AsyncStorage.getItem('user');

            if (token && userData) {
                // Check if user has refresh token (new format)
                if (!refreshToken) {
                    console.log('🔄 Old session detected, migrating to new token format...');
                    // Clear old session to force re-login with new token format
                    await AsyncStorage.multiRemove(['token', 'user']);
                    setUser(null);
                } else {
                    setUser(JSON.parse(userData));
                }
            } else {
                setUser(null);
            }
        } catch (error) {
            console.error('Failed to load user', error);
        } finally {
            await new Promise(resolve => setTimeout(resolve, 2500));
            setIsLoading(false);
        }
    };

    loadUser();
}, []);
