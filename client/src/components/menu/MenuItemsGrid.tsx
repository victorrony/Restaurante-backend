import React, { useState } from "react";
import { Grid, Card, CardMedia, CardContent, Typography, Box, Chip, IconButton, Tooltip, Button, Stack } from "@mui/material";
import { Visibility, Edit, Delete, ImageNotSupported, Add, Remove, ShoppingCart } from "@mui/icons-material";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../../store/store";
import { addItem, updateQuantity, removeItem } from "../../store/slices/cartSlice";
import { MenuItem, Category } from "../../types";

// Lightweight shape for displaying items in the grid without requiring full backend Category fields
export interface GridMenuItem {
   id: string;
   name: string;
   description?: string;
   price: number;
   available?: boolean;
   preparationTime?: number;
   category?: { name: string };
   image?: string;
}

export interface MenuItemsGridProps {
   items: GridMenuItem[];
   onView?: (item: GridMenuItem) => void;
   onEdit?: (item: GridMenuItem) => void;
   onDelete?: (item: GridMenuItem) => void;
   showCartActions?: boolean; // New prop to show/hide cart functionality
}

const MenuItemsGrid: React.FC<MenuItemsGridProps> = ({ items, onView, onEdit, onDelete, showCartActions = false }) => {
   const dispatch = useDispatch();
   const [imageErrors, setImageErrors] = useState<Set<string>>(new Set());
   const [imageLoading, setImageLoading] = useState<Set<string>>(new Set());

   // Get user role to determine if cart actions should be shown
   const userRole = useSelector((state: RootState) => state.auth.user?.role);
   const shouldShowCartActions = showCartActions && userRole === "RECEPCIONISTA";

   // Get all cart items to access cart item IDs for quantity updates
   const cartItems = useSelector((state: RootState) => state.cart.items);

   // Pre-calculate quantities for all items to avoid conditional hook calls
   const itemQuantities = useSelector((state: RootState) => {
      const quantities: Record<string, number> = {};
      items.forEach(item => {
         const cartItem = state.cart.items.find(ci => ci.menuItemId === item.id);
         quantities[item.id] = cartItem ? cartItem.quantity : 0;
      });
      return quantities;
   });

   const handleImageError = (itemId: string) => {
      setImageErrors(prev => {
         const newSet = new Set(prev);
         newSet.add(itemId);
         return newSet;
      });
      setImageLoading(prev => {
         const newSet = new Set(prev);
         newSet.delete(itemId);
         return newSet;
      });
   };

   const handleImageLoad = (itemId: string) => {
      setImageLoading(prev => {
         const newSet = new Set(prev);
         newSet.delete(itemId);
         return newSet;
      });
   };

   const handleImageLoadStart = (itemId: string) => {
      setImageLoading(prev => {
         const newSet = new Set(prev);
         newSet.add(itemId);
         return newSet;
      });
   };

   const handleAddToCart = (item: GridMenuItem, quantity: number = 1) => {
      // Create a default category that satisfies the Category interface
      const defaultCategory: Category = {
         id: '',
         name: 'Sem categoria',
         description: '',
         active: true,
      };

      // Create a proper MenuItem object that satisfies the interface requirements
      const menuItem: MenuItem = {
         id: item.id,
         name: item.name,
         description: item.description || '',
         price: item.price,
         image: item.image || '',
         available: item.available ?? true,
         preparationTime: item.preparationTime,
         categoryId: '', // Not available in GridMenuItem, will be empty string
         category: item.category ? {
            id: '',
            name: item.category.name,
            description: '',
            active: true,
         } : defaultCategory,
         // Default values for missing MenuItem fields
         isBase: false,
         isProteina: false,
         isAcompanhamento: false,
         isBebida: false,
         isPratoDoDia: false,
         isSobremesa: false,
      };

      dispatch(addItem({ menuItem, quantity }));
   };

   return (
      <Grid container spacing={{ xs: 2, sm: 3, md: 4 }}>
         {items.map((item) => {
            const hasImageError = imageErrors.has(item.id);
            const isImageLoading = imageLoading.has(item.id);
            const hasImage = item.image && !hasImageError;

            return (
               <Grid item xs={12} sm={6} md={4} lg={2.4} xl={2} key={item.id}>
                  <Card
                     sx={{
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        transition: "all 0.3s ease-in-out",
                        '&:hover': {
                           transform: "translateY(-4px)",
                           boxShadow: (theme) => theme.shadows[8],
                        },
                        opacity: item.available ? 1 : 0.7,
                     }}
                  >
                     <Box sx={{ position: "relative", overflow: "hidden" }}>
                        {hasImage ? (
                           <CardMedia
                              component="img"
                              height={200}
                              image={item.image}
                              alt={item.name}
                              onError={() => handleImageError(item.id)}
                              onLoad={() => handleImageLoad(item.id)}
                              onLoadStart={() => handleImageLoadStart(item.id)}
                              sx={{
                                 objectFit: "cover",
                                 transition: "transform 0.3s ease-in-out",
                                 '&:hover': {
                                    transform: "scale(1.05)",
                                 },
                              }}
                           />
                        ) : (
                           <CardMedia
                              component="div"
                              sx={{
                                 height: 200,
                                 backgroundColor: "#f5f5f5",
                                 display: "flex",
                                 alignItems: "center",
                                 justifyContent: "center",
                                 flexDirection: "column",
                                 gap: 1,
                              }}
                           >
                              <ImageNotSupported sx={{ fontSize: 48, color: "text.disabled" }} />
                              <Typography variant="body2" color="text.secondary" textAlign="center">
                                 {hasImageError ? "Erro ao carregar imagem" : "Sem imagem"}
                              </Typography>
                           </CardMedia>
                        )}

                        {/* Loading overlay */}
                        {isImageLoading && (
                           <Box
                              sx={{
                                 position: "absolute",
                                 top: 0,
                                 left: 0,
                                 right: 0,
                                 bottom: 0,
                                 display: "flex",
                                 alignItems: "center",
                                 justifyContent: "center",
                                 backgroundColor: "rgba(255, 255, 255, 0.8)",
                              }}
                           >
                              <Typography variant="body2" color="text.secondary">
                                 Carregando...
                              </Typography>
                           </Box>
                        )}

                        {/* Availability badge */}
                        <Box
                           sx={{
                              position: "absolute",
                              top: 8,
                              right: 8,
                           }}
                        >
                           <Chip
                              label={item.available ? "Disponível" : "Indisponível"}
                              color={item.available ? "success" : "error"}
                              size="small"
                              sx={{
                                 fontWeight: "bold",
                                 boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
                              }}
                           />
                        </Box>
                     </Box>

                     <CardContent sx={{ flexGrow: 1, display: "flex", flexDirection: "column" }}>
                        <Box mb={1}>
                           <Typography
                              variant="h6"
                              fontWeight="bold"
                              sx={{
                                 overflow: "hidden",
                                 textOverflow: "ellipsis",
                                 display: "-webkit-box",
                                 WebkitLineClamp: 2,
                                 WebkitBoxOrient: "vertical",
                                 lineHeight: 1.2,
                                 minHeight: "2.4em",
                              }}
                           >
                              {item.name}
                           </Typography>
                        </Box>

                        {item.description && (
                           <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{
                                 mb: 2,
                                 overflow: "hidden",
                                 textOverflow: "ellipsis",
                                 display: "-webkit-box",
                                 WebkitLineClamp: 3,
                                 WebkitBoxOrient: "vertical",
                                 lineHeight: 1.4,
                                 minHeight: "4.2em",
                                 flexGrow: 1,
                              }}
                           >
                              {item.description}
                           </Typography>
                        )}

                        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                           <Typography
                              variant="h5"
                              color="primary"
                              fontWeight="bold"
                              sx={{ color: "#f97316" }}
                           >
                              R$ {item.price.toFixed(2)}
                           </Typography>
                           {item.preparationTime != null && (
                              <Chip
                                 label={`${item.preparationTime} min`}
                                 variant="outlined"
                                 size="small"
                                 sx={{ fontWeight: "medium" }}
                              />
                           )}
                        </Box>

                        {item.category?.name && (
                           <Box mb={2}>
                              <Chip
                                 label={item.category.name}
                                 variant="filled"
                                 size="small"
                                 sx={{
                                    backgroundColor: "primary.main",
                                    color: "white",
                                    fontWeight: "medium",
                                 }}
                              />
                           </Box>
                        )}

                        {/* Cart Actions - Only for Receptionists */}
                        {shouldShowCartActions && item.available && (
                           <Box sx={{ mb: 2 }}>
                              {(() => {
                                 const currentQuantity = itemQuantities[item.id];
                                 return currentQuantity > 0 ? (
                                    // Quantity Controls for items already in cart
                                    <Stack direction="row" alignItems="center" justifyContent="center" spacing={1}>
                                       <IconButton
                                          size="small"
                                          color="primary"
                                          onClick={() => {
                                             // For decreasing quantity, we need to use the cart slice updateQuantity action
                                             // since addItem always adds, never subtracts
                                             const cartItem = cartItems.find(ci => ci.menuItemId === item.id);
                                             if (cartItem && cartItem.quantity > 1) {
                                                dispatch(updateQuantity({ itemId: cartItem.id, quantity: cartItem.quantity - 1 }));
                                             } else if (cartItem) {
                                                dispatch(removeItem(cartItem.id));
                                             }
                                          }}
                                          sx={{
                                             bgcolor: 'primary.main',
                                             color: 'white',
                                             '&:hover': { bgcolor: 'primary.dark' },
                                             width: 32,
                                             height: 32,
                                          }}
                                       >
                                          <Remove fontSize="small" />
                                       </IconButton>
                                       <Typography
                                          variant="h6"
                                          fontWeight="bold"
                                          sx={{
                                             minWidth: 40,
                                             textAlign: 'center',
                                             color: 'primary.main',
                                          }}
                                       >
                                          {currentQuantity}
                                       </Typography>
                                       <IconButton
                                          size="small"
                                          color="primary"
                                          onClick={() => handleAddToCart(item, 1)}
                                          sx={{
                                             bgcolor: 'primary.main',
                                             color: 'white',
                                             '&:hover': { bgcolor: 'primary.dark' },
                                             width: 32,
                                             height: 32,
                                          }}
                                       >
                                          <Add fontSize="small" />
                                       </IconButton>
                                    </Stack>
                                 ) : (
                                    // Add to Cart Button
                                    <Button
                                       variant="contained"
                                       fullWidth
                                       startIcon={<ShoppingCart />}
                                       onClick={() => handleAddToCart(item)}
                                       sx={{
                                          bgcolor: '#f97316',
                                          '&:hover': { bgcolor: '#ea580c' },
                                          borderRadius: 2,
                                          py: 1,
                                          fontWeight: 'bold',
                                       }}
                                    >
                                       Adicionar
                                    </Button>
                                 );
                              })()}
                           </Box>
                        )}

                        {/* Unavailable overlay for cart actions */}
                        {shouldShowCartActions && !item.available && (
                           <Box sx={{ mb: 2 }}>
                              <Button
                                 variant="outlined"
                                 fullWidth
                                 disabled
                                 sx={{
                                    borderRadius: 2,
                                    py: 1,
                                    color: 'text.disabled',
                                    borderColor: 'divider',
                                 }}
                              >
                                 Indisponível
                              </Button>
                           </Box>
                        )}

                        <Box display="flex" justifyContent="space-around" pt={1}>
                           <Tooltip title="Visualizar item" placement="top">
                              <IconButton
                                 size="medium"
                                 color="primary"
                                 onClick={() => onView?.(item)}
                                 sx={{
                                    '&:hover': {
                                       backgroundColor: "primary.main",
                                       color: "white",
                                    }
                                 }}
                              >
                                 <Visibility />
                              </IconButton>
                           </Tooltip>
                           {onEdit && (
                              <Tooltip title="Editar item" placement="top">
                                 <IconButton
                                    size="medium"
                                    color="info"
                                    onClick={() => onEdit(item)}
                                    sx={{
                                       '&:hover': {
                                          backgroundColor: "info.main",
                                          color: "white",
                                       }
                                    }}
                                 >
                                    <Edit />
                                 </IconButton>
                              </Tooltip>
                           )}
                           {onDelete && (
                              <Tooltip title="Remover item" placement="top">
                                 <IconButton
                                    size="medium"
                                    color="error"
                                    onClick={() => onDelete(item)}
                                    sx={{
                                       '&:hover': {
                                          backgroundColor: "error.main",
                                          color: "white",
                                       }
                                    }}
                                 >
                                    <Delete />
                                 </IconButton>
                              </Tooltip>
                           )}
                        </Box>
                     </CardContent>
                  </Card>
               </Grid>
            );
         })}
      </Grid>
   );
};

export default MenuItemsGrid;
