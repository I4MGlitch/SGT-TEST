// src/components/ProductFormModal.tsx
"use client";

import React, { useEffect } from "react";
import { Modal, Form, Input, InputNumber, Button, message } from "antd";
import axiosInstance from "@/lib/AxiosInstance";
import type { Product } from "@/types/product";

type Props = {
  open: boolean;
  onClose: () => void;
  product: Product | null;
  onSuccess: () => void;
};

export default function ProductFormModal({ open, onClose, product, onSuccess }: Props) {
  const [form] = Form.useForm();

  useEffect(() => {
    if (product) {
      form.setFieldsValue({
        product_title: product.product_title,
        product_price: product.product_price,
        product_description: product.product_description,
        product_category: product.product_category,
        product_image: product.product_image
      });
    } else {
      form.resetFields();
    }
  }, [product, form]);

  const submit = async () => {
    try {
      const values = await form.validateFields();
      if (product) {
        await axiosInstance.put(`/${product.product_id}`, values);
        message.success("Product updated");
      } else {
        await axiosInstance.post("", values);
        message.success("Product created");
      }
      onSuccess();
    } catch (err) {
      console.error(err);
      message.error("Failed to save product");
    }
  };

  return (
    <Modal title={product ? "Edit Product" : "Create Product"} open={open} onCancel={onClose} footer={[
      <Button key="back" onClick={onClose}>Cancel</Button>,
      <Button key="submit" type="primary" onClick={submit}>{product ? "Update Product" : "Create Product"}</Button>
    ]}>
      <Form layout="vertical" form={form}>
        <Form.Item name="product_title" label={<strong>Product Title</strong>} rules={[{ required: true, message: "Please enter a title" }]}>
          <Input />
        </Form.Item>
        <Form.Item name="product_price" label={<strong>Price</strong>} rules={[{ required: true, message: "Please enter a price" }]}>
          <InputNumber style={{ width: "100%" }} min={0} />
        </Form.Item>
        <Form.Item name="product_category" label={<strong>Category</strong>}>
          <Input />
        </Form.Item>
        <Form.Item name="product_description" label={<strong>Description</strong>}>
          <Input.TextArea rows={4} />
        </Form.Item>
        <Form.Item name="product_image" label={<strong>Image URL</strong>}>
          <Input />
        </Form.Item>
      </Form>
    </Modal>
  );
}
