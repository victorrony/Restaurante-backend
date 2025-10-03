import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { MenuItem, CreateOrderRequest } from "../../types";
import { ordersAPI } from "../../services/api";

export interface CartItem {
   id: string;
   menuItemId: string;
   menuItem: MenuItem;
   quantity: number;
   price: number;
   notes?: string;
}

export interface CartState {
   items: CartItem[];
   tableNumber: number | null;
   customerCount: number;
   notes?: string;
   isDrawerOpen: boolean;
   loading: boolean;
   error: string | null;
   tableId: string | null;
   // Calculated values
   subtotal: number;
   total: number;
   itemCount: number;
}

// Type guard to validate cart data structure
const isValidCartData = (data: any): data is Partial<CartState> => {
   return (
      data &&
      typeof data === 'object' &&
      (Array.isArray(data.items) || data.items === undefined) &&
      (typeof data.tableNumber === 'number' || data.tableNumber === null || data.tableNumber === undefined) &&
      (typeof data.customerCount === 'number' || data.customerCount === undefined) &&
      (typeof data.notes === 'string' || data.notes === undefined) &&
      (typeof data.tableId === 'string' || data.tableId === null || data.tableId === undefined)
   );
};

// Load cart from localStorage with comprehensive error handling
const loadCartFromStorage = (): Partial<CartState> => {
   try {
      const savedCart = localStorage.getItem('restaurante_cart');
      if (savedCart) {
         const parsed = JSON.parse(savedCart);

         // Validate the parsed data structure
         if (isValidCartData(parsed)) {
            return {
               items: Array.isArray(parsed.items) ? parsed.items : [],
               tableNumber: typeof parsed.tableNumber === 'number' ? parsed.tableNumber : null,
               customerCount: typeof parsed.customerCount === 'number' ? parsed.customerCount : 1,
               notes: typeof parsed.notes === 'string' ? parsed.notes : '',
               tableId: typeof parsed.tableId === 'string' ? parsed.tableId : null,
            };
         } else {
            console.warn('Invalid cart data structure in localStorage, using defaults');
         }
      }
   } catch (error) {
      console.warn('Error loading cart from localStorage:', error);
      // Clear corrupted data
      try {
         localStorage.removeItem('restaurante_cart');
      } catch (clearError) {
         console.warn('Error clearing corrupted cart data:', clearError);
      }
   }
   return {};
};

// Save cart to localStorage with comprehensive error handling
const saveCartToStorage = (state: CartState) => {
   try {
      const cartData = {
         items: state.items,
         tableNumber: state.tableNumber,
         customerCount: state.customerCount,
         notes: state.notes,
         tableId: state.tableId,
      };

      const serialized = JSON.stringify(cartData);

      // Check if the serialized data is not too large (5MB limit for most browsers)
      if (serialized.length > 5 * 1024 * 1024) {
         console.warn('Cart data is too large to save to localStorage');
         return;
      }

      localStorage.setItem('restaurante_cart', serialized);
   } catch (error) {
      // Handle specific localStorage errors
      if (error instanceof DOMException) {
         switch (error.name) {
            case 'QuotaExceededError':
               console.warn('localStorage quota exceeded, unable to save cart');
               // Attempt to clear some space by removing the cart data
               try {
                  localStorage.removeItem('restaurante_cart');
               } catch (clearError) {
                  console.warn('Failed to clear cart data after quota exceeded:', clearError);
               }
               break;
            case 'SecurityError':
               console.warn('localStorage access denied due to security settings');
               break;
            default:
               console.warn('localStorage error:', error.message);
         }
      } else {
         console.warn('Error saving cart to localStorage:', error);
      }
   }
};

// Calculate cart totals
const calculateTotals = (items: CartItem[]) => {
   const subtotal = items.reduce((total, item) => total + (item.price * item.quantity), 0);
   const itemCount = items.reduce((total, item) => total + item.quantity, 0);

   return {
      subtotal,
      total: subtotal, // No taxes or fees for now
      itemCount,
   };
};

const initialState: CartState = {
   items: [],
   tableNumber: null,
   customerCount: 1,
   notes: '',
   isDrawerOpen: false,
   loading: false,
   error: null,
   tableId: null,
   subtotal: 0,
   total: 0,
   itemCount: 0,
   ...loadCartFromStorage(),
};

// Recalculate totals for initial state
const totals = calculateTotals(initialState.items);
Object.assign(initialState, totals);

// Async thunks
export const submitOrder = createAsyncThunk(
   "cart/submitOrder",
   async (_, { getState, rejectWithValue }) => {
      try {
         const state = getState() as { cart: CartState };
         const { cart } = state;

         if (!cart.tableId) {
            throw new Error('Mesa não selecionada');
         }

         if (cart.items.length === 0) {
            throw new Error('Carrinho vazio');
         }

         const orderData: CreateOrderRequest = {
            tableId: cart.tableId,
            items: cart.items.map(item => ({
               menuItemId: item.menuItemId,
               quantity: item.quantity,
               price: item.price,
               notes: item.notes,
            })),
            notes: cart.notes,
         };

         const order = await ordersAPI.createOrder(orderData);
         return order;
      } catch (error: any) {
         return rejectWithValue(error.response?.data?.message || error.message || "Erro ao enviar pedido");
      }
   }
);

const cartSlice = createSlice({
   name: "cart",
   initialState,
   reducers: {
      // Add item to cart
      addItem: (state, action: PayloadAction<{ menuItem: MenuItem; quantity?: number; notes?: string }>) => {
         const { menuItem, quantity = 1, notes } = action.payload;

         // Check if item already exists in cart
         const existingItemIndex = state.items.findIndex(item => item.menuItemId === menuItem.id);

         if (existingItemIndex >= 0) {
            // Update quantity of existing item
            state.items[existingItemIndex].quantity += quantity;
            if (notes) {
               state.items[existingItemIndex].notes = notes;
            }
         } else {
            // Add new item to cart
            const cartItem: CartItem = {
               id: `cart_${menuItem.id}_${Date.now()}`,
               menuItemId: menuItem.id,
               menuItem,
               quantity,
               price: menuItem.price,
               notes,
            };
            state.items.push(cartItem);
         }

         // Recalculate totals
         const totals = calculateTotals(state.items);
         Object.assign(state, totals);

         // Save to localStorage
         saveCartToStorage(state);
      },

      // Remove item from cart completely
      removeItem: (state, action: PayloadAction<string>) => {
         const itemId = action.payload;
         state.items = state.items.filter(item => item.id !== itemId);

         // Recalculate totals
         const totals = calculateTotals(state.items);
         Object.assign(state, totals);

         // Save to localStorage
         saveCartToStorage(state);
      },

      // Update item quantity
      updateQuantity: (state, action: PayloadAction<{ itemId: string; quantity: number }>) => {
         const { itemId, quantity } = action.payload;

         if (quantity <= 0) {
            // Remove item if quantity is 0 or negative
            state.items = state.items.filter(item => item.id !== itemId);
         } else {
            // Update quantity
            const item = state.items.find(item => item.id === itemId);
            if (item) {
               item.quantity = quantity;
            }
         }

         // Recalculate totals
         const totals = calculateTotals(state.items);
         Object.assign(state, totals);

         // Save to localStorage
         saveCartToStorage(state);
      },

      // Update item notes
      updateItemNotes: (state, action: PayloadAction<{ itemId: string; notes?: string }>) => {
         const { itemId, notes } = action.payload;
         const item = state.items.find(item => item.id === itemId);
         if (item) {
            item.notes = notes;
         }

         // Save to localStorage
         saveCartToStorage(state);
      },

      // Set table information
      setTableInfo: (state, action: PayloadAction<{ tableId: string; tableNumber: number; customerCount: number }>) => {
         const { tableId, tableNumber, customerCount } = action.payload;
         state.tableId = tableId;
         state.tableNumber = tableNumber;
         state.customerCount = customerCount;

         // Save to localStorage
         saveCartToStorage(state);
      },

      // Set order notes
      setNotes: (state, action: PayloadAction<string>) => {
         state.notes = action.payload;

         // Save to localStorage
         saveCartToStorage(state);
      },

      // Toggle cart drawer
      toggleDrawer: (state) => {
         state.isDrawerOpen = !state.isDrawerOpen;
      },

      // Open cart drawer
      openDrawer: (state) => {
         state.isDrawerOpen = true;
      },

      // Close cart drawer
      closeDrawer: (state) => {
         state.isDrawerOpen = false;
      },

      // Clear cart
      clearCart: (state) => {
         state.items = [];
         state.tableNumber = null;
         state.customerCount = 1;
         state.notes = '';
         state.tableId = null;
         state.subtotal = 0;
         state.total = 0;
         state.itemCount = 0;
         state.error = null;

         // Clear localStorage
         localStorage.removeItem('restaurante_cart');
      },

      // Clear error
      clearError: (state) => {
         state.error = null;
      },

      // This reducer was meant for external use but reducers don't return values
      // The selector selectItemQuantity serves this purpose instead
      // getItemQuantity: (state, action: PayloadAction<string>) => {
      //    const menuItemId = action.payload;
      //    const item = state.items.find(item => item.menuItemId === menuItemId);
      //    return item ? item.quantity : 0;
      // },
   },
   extraReducers: (builder) => {
      builder
         // Submit order
         .addCase(submitOrder.pending, (state) => {
            state.loading = true;
            state.error = null;
         })
         .addCase(submitOrder.fulfilled, (state) => {
            state.loading = false;
            // Clear cart after successful order submission
            state.items = [];
            state.tableNumber = null;
            state.customerCount = 1;
            state.notes = '';
            state.tableId = null;
            state.subtotal = 0;
            state.total = 0;
            state.itemCount = 0;
            state.isDrawerOpen = false;

            // Clear localStorage
            localStorage.removeItem('restaurante_cart');
         })
         .addCase(submitOrder.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
         });
   },
});

export const {
   addItem,
   removeItem,
   updateQuantity,
   updateItemNotes,
   setTableInfo,
   setNotes,
   toggleDrawer,
   openDrawer,
   closeDrawer,
   clearCart,
   clearError,
} = cartSlice.actions;

// Selectors
export const selectCartItems = (state: { cart: CartState }) => state.cart.items;
export const selectCartSubtotal = (state: { cart: CartState }) => state.cart.subtotal;
export const selectCartTotal = (state: { cart: CartState }) => state.cart.total;
export const selectCartItemCount = (state: { cart: CartState }) => state.cart.itemCount;
export const selectIsDrawerOpen = (state: { cart: CartState }) => state.cart.isDrawerOpen;
export const selectTableInfo = (state: { cart: CartState }) => ({
   tableId: state.cart.tableId,
   tableNumber: state.cart.tableNumber,
   customerCount: state.cart.customerCount,
});
export const selectCartNotes = (state: { cart: CartState }) => state.cart.notes;
export const selectCartLoading = (state: { cart: CartState }) => state.cart.loading;
export const selectCartError = (state: { cart: CartState }) => state.cart.error;

// Helper selector to get quantity of specific menu item in cart
export const selectItemQuantity = (menuItemId: string) => (state: { cart: CartState }) => {
   const item = state.cart.items.find(item => item.menuItemId === menuItemId);
   return item ? item.quantity : 0;
};

export default cartSlice.reducer;