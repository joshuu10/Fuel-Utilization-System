import { Box, Typography, Button, Card, CardContent, useTheme, alpha } from '@mui/material'

const PageHeader = ({ 
  title, 
  subtitle, 
  icon: Icon, 
  action, 
  gradient = true 
}) => {
  const theme = useTheme()

  return (
    <Card
      elevation={0}
      sx={{
        mb: 3,
        background: gradient
          ? 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)'
          : 'white',
        color: gradient ? 'white' : theme.palette.text.primary,
        border: gradient ? 'none' : '1px solid #e2e8f0',
      }}
    >
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {Icon && (
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  backgroundColor: gradient
                    ? alpha('#ffffff', 0.2)
                    : alpha(theme.palette.primary.main, 0.1),
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon sx={{ fontSize: 32, color: gradient ? 'white' : theme.palette.primary.main }} />
              </Box>
            )}
            <Box>
              <Typography
                variant="h4"
                fontWeight={700}
                sx={{
                  mb: subtitle ? 0.5 : 0,
                  color: gradient ? 'white' : theme.palette.primary.main,
                }}
              >
                {title}
              </Typography>
              {subtitle && (
                <Typography
                  variant="body2"
                  sx={{
                    opacity: gradient ? 0.9 : 0.7,
                    color: gradient ? 'white' : theme.palette.text.secondary,
                  }}
                >
                  {subtitle}
                </Typography>
              )}
            </Box>
          </Box>
          {action && (
            <Box>
              {action}
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  )
}

export default PageHeader
