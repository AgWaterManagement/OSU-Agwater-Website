import { useCallback, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { Alert, Table, Tag, Typography, message } from 'antd';
import { secrets } from '../../secrets.js';

const { Text, Title } = Typography;

const UserManager = ({ apiBase = 'https://agwater.org:5556' }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${apiBase}/agwqplan/auth/users?apiKey=${secrets.agwqplan_api_admin_key}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': secrets.agwater_api_key,
        },
      });

      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(body.error || body.message || 'Unable to load users.');
      }
      const userList = Array.isArray(body)
        ? body
        : body.users || body.data || body.results || [];

      setUsers(Array.isArray(userList) ? userList : []);
    } catch (fetchError) {
      const messageText = fetchError.message || 'Unable to load users.';
      setError(messageText);
      setUsers([]);
      message.error(messageText);
    } finally {
      setLoading(false);
    }
  }, [apiBase]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const columns = [
    {
      title: 'User',
      dataIndex: 'username',
      key: 'username',
      sorter: (a, b) => String(a.username || '').localeCompare(String(b.username || '')),
      render: (username) => username || <Text type="secondary">Unnamed user</Text>,
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      sorter: (a, b) => String(a.email || '').localeCompare(String(b.email || '')),
      render: (email) => email || <Text type="secondary">Not provided</Text>,
    },
    {
      title: 'Last Login',
      dataIndex: 'last_login_at',
      key: 'last_login_at',
      sorter: (a, b) => {
        const aTime = a.last_login_at ? new Date(a.last_login_at).getTime() : 0;
        const bTime = b.last_login_at ? new Date(b.last_login_at).getTime() : 0;
        return aTime - bTime;
      },
      render: (lastLoginAt) => {
        if (!lastLoginAt) return <Text type="secondary">Never</Text>;

        const date = new Date(lastLoginAt);
        if (Number.isNaN(date.getTime())) return <Text type="secondary">Unknown</Text>;

        return new Intl.DateTimeFormat(undefined, {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: 'numeric',
          minute: '2-digit',
        }).format(date);
      },
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      sorter: (a, b) => String(a.role || '').localeCompare(String(b.role || '')),
      filters: Array.from(new Set(users.map((user) => user.role).filter(Boolean))).map((role) => ({
        text: role,
        value: role,
      })),
      onFilter: (value, record) => record.role === value,
      render: (role) => role
        ? <Tag color={role === 'admin' ? 'gold' : 'blue'}>{role}</Tag>
        : <Text type="secondary">No role</Text>,
    },
  ];

  return (
    <>
      <Title level={4}>User Management</Title>
      <Text type="secondary">View the users and roles configured for the Ag Water Quality Planner.</Text>

      {error && (
        <Alert
          type="error"
          showIcon
          message="Users could not be loaded"
          description={error}
          style={{ marginTop: 16, marginBottom: 16 }}
        />
      )}

      <Table
        rowKey={(user) => user.id || user.username || user.email}
        columns={columns}
        dataSource={users}
        loading={loading}
        size="middle"
        pagination={{ pageSize: 10, showSizeChanger: true }}
        locale={{ emptyText: loading ? 'Loading users...' : 'No users found' }}
        style={{ marginTop: 16 }}
      />
    </>
  );
};

UserManager.propTypes = {
  apiBase: PropTypes.string,
};

export default UserManager;
