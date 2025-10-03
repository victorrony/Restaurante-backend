import React from 'react';
import {
   Fab,
   Badge,
   Box,
   Tooltip,
   useTheme,
   useMediaQuery,
   Zoom,
} from '@mui/material';
import { ShoppingCart } from '@mui/icons-material';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store/store';
import { selectCartItemCount, selectCartTotal, openDrawer } from '../../store/slices/cartSlice';

const CartButton: React.FC = () => {
   const dispatch = useDispatch();
   const theme = useTheme();
   const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

   const itemCount = useSelector((state: RootState) => selectCartItemCount(state));
   const total = useSelector((state: RootState) => selectCartTotal(state));

   const handleClick = () => {
      dispatch(openDrawer());
   };

   // Don't show cart button if cart is empty
   if (itemCount === 0) {
      return null;
   }

   return (
      <Zoom in={itemCount > 0} timeout={300}>
         <Box
            sx={{
               position: 'fixed',
               bottom: isMobile ? 16 : 24,
               right: isMobile ? 16 : 24,
               zIndex: theme.zIndex.speedDial,
            }}
         >
            <Tooltip
               title={
                  <Box>
                     <div>{itemCount} {itemCount === 1 ? 'item' : 'itens'}</div>
                     <div>Total: R$ {total.toFixed(2)}</div>
                  </Box>
               }
               placement="left"
            >
               <Fab
                  color="primary"
                  onClick={handleClick}
                  sx={{
                     backgroundColor: '#f97316',
                     '&:hover': {
                        backgroundColor: '#ea580c',
                        transform: 'scale(1.1)',
                     },
                     transition: 'all 0.3s ease-in-out',
                     boxShadow: '0 4px 20px rgba(249, 115, 22, 0.4)',
                     width: isMobile ? 56 : 64,
                     height: isMobile ? 56 : 64,
                  }}
               >
                  <Badge
                     badgeContent={itemCount}
                     color="error"
                     max={99}
                     sx={{
                        '& .MuiBadge-badge': {
                           backgroundColor: '#dc2626',
                           color: 'white',
                           fontWeight: 'bold',
                           fontSize: '0.75rem',
                           minWidth: 22,
                           height: 22,
                           borderRadius: '50%',
                           border: '2px solid white',
                        },
                     }}
                  >
                     <ShoppingCart
                        sx={{
                           fontSize: isMobile ? 24 : 28,
                           color: 'white',
                        }}
                     />
                  </Badge>
               </Fab>
            </Tooltip>
         </Box>
      </Zoom>
   );
};

export default CartButton;