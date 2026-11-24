import { Tabs, Typography } from 'antd';
import ConcernsEditor from './ConcernsEditor';
import ConcernQuestionsEditor from './ConcernQuestionsEditor';
import GoalsEditor from './GoalsEditor';
import PracticesEditor from './PracticesEditor';
import ImageManager from './ImageManager';
import UserManager from './UserManager';

const API_BASE = 'https://agwater.org:5556';
const { Title, Text } = Typography;


export default function AdminPanel() {
  const items = [
    {
      key: 'users',
      label: 'Users',
      children: <UserManager apiBase={API_BASE} />,
    },
    {
      key: 'concerns',
      label: 'Concerns',
      children: <ConcernsEditor apiBase={API_BASE} />,
    },
    {
      key: 'questions',
      label: 'Questions',
      children: <ConcernQuestionsEditor apiBase={API_BASE} />,
    },

    {
      key: 'goals',
      label: 'Goals',
      children: <GoalsEditor apiBase={API_BASE} />,
    },
    {
      key: 'practices',
      label: 'Practices',
      children: <PracticesEditor apiBase={API_BASE} />,
    },
    {
      key: 'images',
      label: 'Image Library',
      children: <ImageManager apiBase={API_BASE} />,
    },
  ];

  return (
    <>
      <Title level={3}>Admin Panel</Title>
      <Text>Welcome to the Admin Panel</Text>
      <Tabs items={items} />
    </>
  );
}
