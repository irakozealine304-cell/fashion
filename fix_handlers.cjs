const fs = require('fs');
let code = fs.readFileSync('src/components/AdminDashboard.tsx', 'utf-8');

// Add deleteOrder, deleteUser to useStore
code = code.replace(
  /deleteDriver,/,
  'deleteDriver,\n    deleteOrder,\n    deleteUser,'
);

// Add handlers
const handlers = `
  const handleDeleteOrder = (orderId: string, orderNumber: string) => {
    Swal.fire({
      title: 'Delete Order?',
      text: \`Are you sure you want to permanently delete order \${orderNumber}?\`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#000',
      cancelButtonColor: '#737373',
      confirmButtonText: 'Yes, Delete',
      customClass: { popup: 'rounded-2xl' }
    }).then(async (result) => {
      if (result.isConfirmed) {
        const ok = await deleteOrder(orderId);
        if (ok) {
          Swal.fire({ icon: 'success', title: 'Order Deleted', timer: 1500, showConfirmButton: false });
        }
      }
    });
  };

  const handleDeleteUser = (userId: string, userName: string) => {
    Swal.fire({
      title: 'Delete User?',
      text: \`Are you sure you want to permanently delete \${userName}?\`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#000',
      cancelButtonColor: '#737373',
      confirmButtonText: 'Yes, Delete',
      customClass: { popup: 'rounded-2xl' }
    }).then(async (result) => {
      if (result.isConfirmed) {
        const ok = await deleteUser(userId);
        if (ok) {
          Swal.fire({ icon: 'success', title: 'User Deleted', timer: 1500, showConfirmButton: false });
        }
      }
    });
  };
`;

code = code.replace(/const handleDeleteProduct = /, handlers + '\n  const handleDeleteProduct = ');

fs.writeFileSync('src/components/AdminDashboard.tsx', code);
