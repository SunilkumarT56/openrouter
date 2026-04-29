import { treaty } from '@elysiajs/eden'
import type { Treaty } from '@elysiajs/eden'
import type { App } from 'app'

import { createContext, useContext, type Provider } from 'react';

const client: Treaty.Create<App> = treaty<App>('http://localhost:9008', {
    fetch: {
        credentials: 'include'
    }
}) ;

const ElysiaClientContext = createContext(client);

// Explicitly annotate the type to resolve the "cannot be named" portability error
export const ElysiaClientContextProvider: Provider<typeof client> = ElysiaClientContext.Provider;

export const useElysiaClient = (): Treaty.Create<App> => {
    const client = useContext(ElysiaClientContext);
    return client;
}