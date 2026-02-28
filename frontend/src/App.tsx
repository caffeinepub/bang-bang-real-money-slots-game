import { RouterProvider, createRouter, createRoute, createRootRoute, Outlet } from '@tanstack/react-router';
import { ThemeProvider } from 'next-themes';
import { FamilyProvider } from './lib/familyContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import FamilyProfile from './pages/FamilyProfile';
import Chores from './pages/Chores';
import CalendarPage from './pages/Calendar';
import Moods from './pages/Moods';
import Meals from './pages/Meals';
import ShoppingList from './pages/ShoppingList';

const rootRoute = createRootRoute({
    component: () => (
        <Layout>
            <Outlet />
        </Layout>
    ),
});

const dashboardRoute = createRoute({ getParentRoute: () => rootRoute, path: '/', component: Dashboard });
const familyRoute = createRoute({ getParentRoute: () => rootRoute, path: '/family', component: FamilyProfile });
const choresRoute = createRoute({ getParentRoute: () => rootRoute, path: '/chores', component: Chores });
const calendarRoute = createRoute({ getParentRoute: () => rootRoute, path: '/calendar', component: CalendarPage });
const moodsRoute = createRoute({ getParentRoute: () => rootRoute, path: '/moods', component: Moods });
const mealsRoute = createRoute({ getParentRoute: () => rootRoute, path: '/meals', component: Meals });
const shoppingRoute = createRoute({ getParentRoute: () => rootRoute, path: '/shopping', component: ShoppingList });

const routeTree = rootRoute.addChildren([
    dashboardRoute,
    familyRoute,
    choresRoute,
    calendarRoute,
    moodsRoute,
    mealsRoute,
    shoppingRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
    interface Register {
        router: typeof router;
    }
}

export default function App() {
    return (
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
            <FamilyProvider>
                <RouterProvider router={router} />
            </FamilyProvider>
        </ThemeProvider>
    );
}
