import React from "react";
import {
   Box,
   Card,
   CardContent,
   Typography,
   Button,
   Avatar,
   Grid,
} from "@mui/material";

interface QuickAction {
   title: string;
   icon: React.ReactNode;
   color: string;
   description: string;
   onClick?: () => void;
}

interface QuickActionsProps {
   title: string;
   actions: QuickAction[];
   roleColor?: string;
}

const QuickActions: React.FC<QuickActionsProps> = ({
   title,
   actions,
   roleColor = "#3b82f6"
}) => {
   return (
      <Card>
         <CardContent>
            <Typography
               variant="h6"
               gutterBottom
               fontWeight="bold"
               sx={{ mb: 3, color: roleColor }}
            >
               {title}
            </Typography>
            <Grid container spacing={2}>
               {actions.map((action, index) => (
                  <Grid item xs={12} sm={6} md={3} key={index}>
                     <Button
                        variant="outlined"
                        fullWidth
                        onClick={action.onClick}
                        sx={{
                           height: 100,
                           flexDirection: "column",
                           gap: 1,
                           borderColor: `${action.color}40`,
                           color: action.color,
                           "&:hover": {
                              backgroundColor: `${action.color}08`,
                              borderColor: action.color,
                              transform: "translateY(-2px)",
                           },
                           transition: "all 0.3s ease",
                        }}
                     >
                        <Avatar sx={{ backgroundColor: action.color, width: 32, height: 32 }}>
                           {action.icon}
                        </Avatar>
                        <Typography variant="body2" fontWeight="medium" textAlign="center">
                           {action.title}
                        </Typography>
                     </Button>
                  </Grid>
               ))}
            </Grid>
         </CardContent>
      </Card>
   );
};

export default QuickActions;