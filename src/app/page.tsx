'use client';

import { Typography } from 'antd';
import { redirect } from 'next/navigation';

const { Title, Text } = Typography;

export default function HomePage() {
  redirect('/login');
}
