// src/app/products/page.tsx
"use client";


import React, { useEffect, useMemo, useState } from "react";
import axiosInstance from "@/lib/AxiosInstance";
import type { Product } from "@/types/product";
import { Table, Input, Button, Space, Pagination, Typography, message, Popconfirm } from "antd";
import ProductFormModal from "@/components/ProductFormModal";
import debounce from "lodash.debounce";
import { ColumnsType } from "antd/es/table";
import Image from "next/image";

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
      const offset = (p - 1) * limit;
      const res = await axiosInstance.get("", { params: { limit, offset, search: s } });
      const payload = res.data;
      setData(payload.products || []);
      setTotal(payload.total || 0);
    } catch (err) {
      console.error(err);
      message.error("Failed to fetch products");
    } finally {
      setLoading(false);
    }
  };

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

  const handleDelete = async (id: string) => {
    try {
      setLoading(true);
      await axiosInstance.delete(`/${id}`);
      message.success("Deleted");
      // refresh current page, adjust if last item deleted
      fetchData(page, search);
    } catch (err) {
      console.error(err);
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

  const columns: ColumnsType<Product> = [
    {
      title: "Picture",
      dataIndex: "product_image",
      key: "picture",
      width: 80,
      render: (img: string) =>
        img ? (
          <Image
            src={img}
            alt="Product"
            width={128}
            height={108}
            style={{ objectFit: "cover", borderRadius: 6, background: "#f3f3f3" }}
          />
        ) : (
          <div style={{ width: 48, height: 48, background: "#f3f3f3", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", color: "#bbb", fontSize: 12 }}>
            No Image
          </div>
        )
    },
    {
      title: "Title",
      dataIndex: "product_title",
      key: "title",
      render: (t: string) => <Text strong>{t}</Text>
    },
    {
      title: "Price",
      dataIndex: "product_price",
      key: "price",
      render: (p: number) => `Rp ${p || 0}.000,00`
    },
    {
      title: "Category",
      dataIndex: "product_category",
      key: "category"
    },
    {
      title: "Description",
      dataIndex: "product_description",
      key: "desc",
      render: (t: string) => (t && t.length > 80 ? t.slice(0, 80) + "..." : t || "-")
    },
    {
      title: "Actions",
      key: "actions",
      render: (_: any, record: Product) => (
        <Space>
          <Button size="small" onClick={() => { setEditingProduct(record); setModalOpen(true); }}>Edit</Button>
          <Popconfirm title="Delete?" onConfirm={() => handleDelete(record.product_id)}>
            <Button size="small" danger>Delete</Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div>
      <Title level={3} style={{ marginBottom: 20 }}>Product Management</Title>
      <Space style={{ marginBottom: 16 }}>
        <Input.Search placeholder="Search title, description, category" onChange={onSearchChange} allowClear style={{ width: 360 }} />
        <Button type="primary" onClick={() => { setEditingProduct(null); setModalOpen(true); }}>+ Add Product</Button>
      </Space>

      <Table rowKey="product_id" columns={columns} dataSource={data} loading={loading} pagination={false} bordered size="middle" />

      <div style={{ marginTop: 16, display: "flex", justifyContent: "flex-end" }}>
        <Pagination current={page} pageSize={limit} total={total} onChange={handlePageChange} />
      </div>

      <ProductFormModal open={modalOpen} onClose={() => { setModalOpen(false); setEditingProduct(null); }} product={editingProduct} onSuccess={onModalSuccess} />
    </div>
  );
}
