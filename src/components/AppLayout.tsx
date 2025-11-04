'use client';


import { Layout, Menu, ConfigProvider } from "antd";
import Link from "next/link";
import { ShopOutlined, PlusSquareOutlined } from "@ant-design/icons";
import Image from "next/image";

const { Header, Sider, Content } = Layout;

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#096dd9",
          borderRadius: 6,
          fontSize: 14
        }
      }}
    >
      <Layout style={{ minHeight: "100vh" }}>
        <Sider breakpoint="lg" collapsedWidth="0"  style={{ background: "#ffffffff" , borderRight: "2px solid #000000"}}>
          <div style={{ height: 100, marginBottom: 16, color: "black", fontSize: 18, fontWeight: "bold", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", borderBottom: "2px solid #000000" }}>
            <Image
              src="/logo.png" alt="Logo" width={48} height={48} style={{ marginBottom: 8 }}
            />
            SGT
          </div>
          <Menu theme="light" mode="inline" defaultSelectedKeys={["/products"]}>
            <Menu.Item key="/products" icon={<ShopOutlined />}>
              <Link href="/products">Products</Link>
            </Menu.Item>
            <Menu.Item key="/products/create" icon={<PlusSquareOutlined />}>
              <Link href="/products">Create</Link>
            </Menu.Item>
          </Menu>
        </Sider>
        <Layout>
          <Header style={{ padding: "0 16px", background: "#fff", display: "flex", alignItems: "center", gap: 12}}>
            <h3 style={{ margin: 0 }}>Dashboard</h3>
          </Header>
          <Content style={{ margin: 24, padding: 24, background: "#fff", minHeight: 360 }}>
            {children}
          </Content>
        </Layout>
      </Layout>
    </ConfigProvider>
  );
}