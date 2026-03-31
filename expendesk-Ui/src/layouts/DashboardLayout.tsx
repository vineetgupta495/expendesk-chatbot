import { Box } from '@mui/material';
import { Outlet } from 'react-router-dom';
import Sidebar from './components/Sidebar/Sidebar';
import Header from './components/Header/Header';
import { dashboardStyles } from './styles/DashboardLayout.styles';
import SqlDatabaseChatbot from '../components/Chatbot/SqlDatabaseChatbot';

const DashboardLayout = () => {
  return (
    <Box sx={dashboardStyles.container}>
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <Box
        component="main"
        sx={dashboardStyles.main}
      >
        {/* Header */}
        <Header />

        {/* Page Content */}
        <Box sx={dashboardStyles.content}>
          <Outlet />
        </Box>
      </Box>

      <SqlDatabaseChatbot />
    </Box>
  );
};

export default DashboardLayout; 
