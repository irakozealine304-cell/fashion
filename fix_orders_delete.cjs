const fs = require('fs');
let code = fs.readFileSync('src/components/AdminDashboard.tsx', 'utf-8');

const ordersActions = /<button\s*onClick=\{\(\) => setSelectedOrder\(o\)\}\s*className="px-2\.5 py-1 bg-stone-100 hover:bg-stone-200 border border-stone-200 text-stone-900 text-\[10px\] font-bold rounded-lg transition-colors cursor-pointer"\s*>\s*View\s*<\/button>\s*<\/div>/g;

const newOrdersActions = `<button
                                    onClick={() => setSelectedOrder(o)}
                                    className="px-2.5 py-1 bg-stone-100 hover:bg-stone-200 border border-stone-200 text-stone-900 text-[10px] font-bold rounded-lg transition-colors cursor-pointer"
                                  >
                                    View
                                  </button>
                                  <button
                                    onClick={() => handleDeleteOrder(o.id, o.orderNumber || o.id)}
                                    className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
                                    title="Delete Order"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>`;

code = code.replace(ordersActions, newOrdersActions);

// Users tab
const usersActions = /<button\s*onClick=\{\(\) => \{\}\}\s*className="px-3 py-1\.5 bg-stone-100 hover:bg-stone-200 border border-stone-200 text-stone-900 text-\[10px\] font-bold rounded-lg transition-colors"\s*>\s*View\s*<\/button>\s*<\/div>/g;

const newUsersActions = `<button
                                      onClick={() => {}}
                                      className="px-3 py-1.5 bg-stone-100 hover:bg-stone-200 border border-stone-200 text-stone-900 text-[10px] font-bold rounded-lg transition-colors"
                                    >
                                      View
                                    </button>
                                    <button
                                      onClick={() => handleDeleteUser(u.id, u.name)}
                                      className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
                                      title="Delete User"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>`;

code = code.replace(usersActions, newUsersActions);

// Now fix the List View Product Delete button to use handleDeleteProduct
const prodDeleteBtn = /<button\s*onClick=\{\(\) => deleteProduct\(p\.id\)\}\s*className="p-1\.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"\s*>\s*<Trash2 className="w-3\.5 h-3\.5" \/>\s*<\/button>/g;

const newProdDeleteBtn = `<button
                                      onClick={() => handleDeleteProduct(p.id, p.name)}
                                      className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>`;
code = code.replace(prodDeleteBtn, newProdDeleteBtn);


fs.writeFileSync('src/components/AdminDashboard.tsx', code);
