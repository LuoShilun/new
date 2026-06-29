import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { App as AntApp, ConfigProvider, Layout, Menu } from 'antd';
import { useNavigate } from 'react-router-dom';
import { UnorderedListOutlined, DashboardOutlined } from '@ant-design/icons';
import TicketList from './pages/TicketList';
import TicketDetail from './pages/TicketDetail';
import Dashboard from './pages/Dashboard';

const { Header, Content } = Layout;

const navItems = [
  { key: '/tickets', icon: <UnorderedListOutlined />, label: '工单' },
  { key: '/dashboard', icon: <DashboardOutlined />, label: '看板' },
];

const NavBar = () => {
  const navigate = useNavigate();
  return (
    <Header style={{ display: 'flex', alignItems: 'center', padding: '0 24px' }}>
      <div style={{ color: '#fff', fontSize: 18, fontWeight: 'bold', marginRight: 32, whiteSpace: 'nowrap' }}>
        工单管理系统
      </div>
      <Menu
        theme="dark"
        mode="horizontal"
        defaultSelectedKeys={['/tickets']}
        items={navItems}
        onClick={({ key }) => navigate(key)}
        style={{ flex: 1, minWidth: 0 }}
      />
    </Header>
  );
};

const App = () => {
  return (
    <ConfigProvider>
      <AntApp>
        <BrowserRouter>
          <Layout style={{ minHeight: '100vh' }}>
            <NavBar />
            <Content style={{ background: '#f5f5f5' }}>
              <Routes>
                <Route path="/" element={<Navigate to="/tickets" replace />} />
                <Route path="/tickets" element={<TicketList />} />
                <Route path="/tickets/:id" element={<TicketDetail />} />
                <Route path="/dashboard" element={<Dashboard />} />
              </Routes>
            </Content>
          </Layout>
        </BrowserRouter>
      </AntApp>
    </ConfigProvider>
  );
};

export default App;
