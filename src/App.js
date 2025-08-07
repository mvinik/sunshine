import logo from './logo.svg';
import './App.css';
import Alumni from './Pages/Alumni';
import { QueryClient, QueryClientProvider } from 'react-query';
import { BrowserRouter, Route, Routes } from 'react-router-dom';

function App() {
const client = new QueryClient();
  return (
    <QueryClientProvider client={client}>
      <BrowserRouter>
            <Routes>
              <Route  path='/' element={<Alumni />} />
            </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
