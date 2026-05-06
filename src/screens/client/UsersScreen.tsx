import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";

import AddUserModal from "../../components/client/users/AddUserModal";
import UsersFilters from "../../components/client/users/UsersFilters";
import UsersHeader from "../../components/client/users/UsersHeader";
import UsersPagination from "../../components/client/users/UsersPagination";
import UsersTable from "../../components/client/users/UsersTable";

import { useAuth } from "../../context/AuthContext";
import { useUsers } from "../../context/UsersContext";
import api from "../../services/api";
import { useOutlet } from "../../context/OutletContext";
import { useBreakpoint } from "../../hooks/usebreakpoint"

const ITEMS_PER_PAGE = 6;

export default function UsersScreen() {
  const { isSmallPhone, isMobile, isPhone } = useBreakpoint()
  const { userToken, loading: authLoading } = useAuth();
  const { users, refreshUsers } = useUsers();
  const { selectedOutlet } = useOutlet();

  const [roles, setRoles] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [openAddModal, setOpenAddModal] = useState(false);

  const fetchRoles = async () => {
    if (!userToken) {
      return;
    }

    try {
      const res = await api.get("/roles/plan-roles");
      setRoles(res.data?.data || []);
    } catch (error) {
      console.log("Roles error:", error);
    }
  };

  useEffect(() => {
  if (authLoading || !userToken || !selectedOutlet?.client_id) {
    return;
  }

  console.log("🔥 UsersScreen refetch →", selectedOutlet.client_id);

  refreshUsers();
  fetchRoles();

}, [authLoading, userToken, selectedOutlet]);

  const mappedUsers = users.map((user: any) => ({
    id: user.user_id,
    name: user.name || "",
    email: user.email || "",
    role: user.role_name || "",
    status: user.is_active ? "Active" : "Inactive",
  }));

  const filteredCount = mappedUsers.filter((user) => {
    const searchMatch =
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase()) ||
      user.role.toLowerCase().includes(search.toLowerCase());

    const roleMatch = roleFilter ? user.role === roleFilter : true;
    const statusMatch = statusFilter ? user.status === statusFilter : true;

    return searchMatch && roleMatch && statusMatch;
  }).length;

  const totalPages = Math.max(1, Math.ceil(filteredCount / ITEMS_PER_PAGE));

  useEffect(() => {
    setPage(1);
  }, [roleFilter, search, statusFilter]);

  const handleUserCreated = async () => {
    await refreshUsers();
    setPage(1);
  };

  const padH = isSmallPhone ? 14 : isMobile ? 16 : 20
  const padV = isSmallPhone ? 14 : 20

  return (
    <View style={[styles.container, { paddingHorizontal: padH, paddingTop: padV }]}>
      <UsersHeader onAddUser={() => setOpenAddModal(true)} />

      <UsersFilters
        search={search}
        setSearch={setSearch}
        role={roleFilter}
        setRole={setRoleFilter}
        status={statusFilter}
        setStatus={setStatusFilter}
        roles={roles}
      />

      <UsersTable
        users={users}
        refresh={refreshUsers}
        search={search}
        role={roleFilter}
        status={statusFilter}
        page={page}
        itemsPerPage={ITEMS_PER_PAGE}
      />

      <UsersPagination page={page} setPage={setPage} totalPages={totalPages} />

      <AddUserModal
        visible={openAddModal}
        onClose={() => setOpenAddModal(false)}
        onUserCreated={handleUserCreated}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f6fa",
    paddingBottom: 20,
  },
})
