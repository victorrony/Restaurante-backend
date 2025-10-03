import React from "react";
import {
   Box,
   Card,
   CardContent,
   Typography,
   Avatar,
   Chip,
   LinearProgress,
} from "@mui/material";
import { TrendingUp, TrendingDown } from "@mui/icons-material";

interface KPICardProps {
   title: string;
   value: string;
   previousValue?: string;
   icon: React.ReactNode;
   color: string;
   change?: string;
   trend?: "up" | "down";
   subtitle: string;
   urgent?: boolean;
   target?: number;
   showProgress?: boolean;
}

const KPICard: React.FC<KPICardProps> = ({
   title,
   value,
   previousValue,
   icon,
   color,
   change,
   trend,
   subtitle,
   urgent = false,
   target,
   showProgress = false,
}) => {
   return (
      <Card
         sx={{
            height: "100%",
            background: `linear-gradient(135deg, ${color}08 0%, ${color}15 100%)`,
            border: urgent ? `4px solid ${color}` : `1px solid ${color}20`,
            transition: "all 0.3s ease",
            "&:hover": {
               transform: "translateY(-4px)",
               boxShadow: `0 8px 25px ${color}25`,
            },
         }}
      >
         <CardContent>
            <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
               <Avatar
                  sx={{
                     backgroundColor: color,
                     width: 48,
                     height: 48,
                  }}
               >
                  {icon}
               </Avatar>
               {change && trend && (
                  <Box display="flex" alignItems="center" gap={0.5}>
                     {trend === "up" ? (
                        <TrendingUp sx={{ color: "#10b981", fontSize: 16 }} />
                     ) : (
                        <TrendingDown sx={{ color: "#ef4444", fontSize: 16 }} />
                     )}
                     <Typography
                        variant="body2"
                        sx={{
                           color: trend === "up" ? "#10b981" : "#ef4444",
                           fontWeight: "bold",
                           fontSize: "0.75rem",
                        }}
                     >
                        {change}
                     </Typography>
                  </Box>
               )}
               {change && !trend && (
                  <Chip
                     label={change}
                     size="small"
                     sx={{
                        backgroundColor: `${color}20`,
                        color: color,
                        fontWeight: "bold",
                     }}
                  />
               )}
            </Box>

            <Typography color="text.secondary" variant="body2" gutterBottom>
               {title}
            </Typography>

            <Typography variant="h5" fontWeight="bold" mb={showProgress ? 1 : 0.5}>
               {value}
            </Typography>

            {showProgress && target && (
               <Box mb={1}>
                  <LinearProgress
                     variant="determinate"
                     value={target}
                     sx={{
                        height: 6,
                        borderRadius: 3,
                        backgroundColor: `${color}20`,
                        '& .MuiLinearProgress-bar': {
                           backgroundColor: color,
                           borderRadius: 3,
                        }
                     }}
                  />
               </Box>
            )}

            <Typography variant="caption" color="text.secondary">
               {subtitle}
            </Typography>
         </CardContent>
      </Card>
   );
};

export default KPICard;