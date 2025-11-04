"use client";

import React, { useEffect, useState, useMemo } from "react";
import axiosInstance from "@/lib/AxiosInstance";
import type { Product } from "@/types/product";
import { Table, Input, Button, Space, Pagination, Typography, message } from "antd";
import ProductFormModal from "@/components/ProductFormModal";
import { ColumnsType } from "antd/es/table";
import debounce from "lodash.debounce";

const { Title, Text } = Typography;

export default function ProductsPage() {
  const [data, setData] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState<number>(1);
  const [limit] = useState<number>(10);
  const [total, setTotal] = useState<number>(0);
  const [search, setSearch] = useState<string>("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const fetchData = async (p = page, s = search) => {
    setLoading(true);
    try {
      const res = await axiosInstance.get("/products", { params: { page: p, limit, search: s } });
      // assume res.data shape: { items: Product[], total: number }
      const payload = res.data;
      setData(payload.items || []);
      setTotal(payload.total || 0);
    } catch (err) {
      console.error(err);
      message.error("Failed to fetch products");
    } finally {
      setLoading(false);
    }
  };

  // debounce search input
  const debouncedFetch = useMemo(
    () =>
      debounce((val: string) => {
        setPage(1);
        fetchData(1, val);
      }, 300),
    []
  );

  useEffect(() => {
    fetchData();
    return () => {
      debouncedFetch.cancel();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    setSearch(v);
    debouncedFetch(v);
  };

  const columns: ColumnsType<Product> = [
    {
      title: "Product Title",
      dataIndex: "product_title",
      key: "title",
      render: (text: string) => <Text strong>{text}</Text>,
    },
    {
      title: "Price",
      dataIndex: "product_price",
      key: "price",
      render: (p: number) => `Rp ${p.toLocaleString()}`,
    },
    {
      title: "Category",
      dataIndex: "product_category",
      key: "category",
    },
    {
      title: "Description",
      dataIndex: "product_description",
      key: "desc",
      render: (t: string) => (t && t.length > 80 ? t.slice(0, 80) + "..." : t || "-"),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_: any, record: Product) => (
        <Space>
          <Button size="small" onClick={() => { setEditingProduct(record); setModalOpen(true); }}>
            Edit
          </Button>
          <Button size="small" danger onClick={() => handleDelete(record.product_id)}>
            Delete
          </Button>
        </Space>
      ),
    },
  ];

  const handleDelete = async (id: string) => {
    // Call external API via proxy — depending on backend API, implement delete or soft-delete
    try {
      setLoading(true);
      // If external API supports DELETE: await axiosInstance.delete("/product", { params: { product_id: id }});
      // If not supported, call PUT with a deleted flag — adapt to external spec
      message.success("Delete action triggered (implement per external API)");
    } catch {
      message.error("Failed to delete");
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (p: number) => {
    setPage(p);
    fetchData(p, search);
  };

  const onModalSuccess = () => {
    setModalOpen(false);
    setEditingProduct(null);
    fetchData(page, search);
  };

  return (
    <div>
      <Title level={3}>Products</Title>
      <Space style={{ marginBottom: 16 }}>
        <Input.Search placeholder="Search title, description, category" onChange={onSearchChange} allowClear style={{ width: 360 }} />
        <Button type="primary" onClick={() => { setEditingProduct(null); setModalOpen(true); }}>
          Create Product
        </Button>
      </Space>

      <Table
        rowKey="product_id"
        columns={columns}
        dataSource={data}
        loading={loading}
        pagination={false}
      />

      <div style={{ marginTop: 16, display: "flex", justifyContent: "flex-end" }}>
        <Pagination current={page} pageSize={limit} total={total} onChange={handlePageChange} />
      </div>

      <ProductFormModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditingProduct(null); }}
        product={editingProduct}
        onSuccess={onModalSuccess}
      />
    </div>
  );
}
