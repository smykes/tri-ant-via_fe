import { lazy, useEffect, useMemo, useState } from 'react';
import { Endpoint } from '../../constants';
import { Link } from 'react-router';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import Avatar from '@mui/material/Avatar';
import {
  Container,
  Card,
  Typography,
  Skeleton,
  TextField,
  InputAdornment,
  Box,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
const ErrorMessage = lazy(() => import('../../Components/ErrorMessage'));
import { IWinnersList } from '../../Interfaces/Interfaces';

function Names() {
  const [dayWinner, setDayWinner] = useState<Array<IWinnersList>>();
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [hasError, setHasError] = useState<boolean>(false);
  const [searchText, setSearchText] = useState<string>('');
  const [debouncedSearch, setDebouncedSearch] = useState<string>('');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchText), 500);
    return () => clearTimeout(timer);
  }, [searchText]);

  const filteredWinners = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();
    if (!dayWinner || !query) return dayWinner;
    return dayWinner.filter((winner) =>
      winner.user.toLowerCase().includes(query)
    );
  }, [dayWinner, debouncedSearch]);

  useEffect(() => {
    async function getAllUsers() {
      try {
        const res = await fetch(`${Endpoint.BACKEND_API}trivia/users`);
        const json = await res.json();
        setIsLoading(false);
        setDayWinner(json);
      } catch (e) {
        setHasError(true);
        setIsLoading(false);
        console.log(e);
      }
    }
    try {
      getAllUsers();
    } catch (e) {
      console.log(e);
      setHasError(true);
      setIsLoading(false);
    }
  }, []);

  return (
    <>
      {!isLoading && !hasError && (
        <Container maxWidth="xs">
          <Typography
            sx={{
              textAlign: 'center',
              fontWeight: 800,
              marginTop: '1em',
              marginBottom: '0',
            }}
            color="text.secondary"
            gutterBottom
            variant="h5"
            component="h1"
          >
            Competitors
          </Typography>
          <Card elevation={3} sx={{ marginTop: '1em', marginBottom: '3em' }}>
            <Box sx={{ padding: '1rem 1rem 0' }}>
              <TextField
                label="Search competitors"
                type="search"
                size="small"
                fullWidth
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon />
                      </InputAdornment>
                    ),
                  },
                }}
              />
            </Box>
            {filteredWinners?.length === 0 && (
              <Typography
                sx={{ padding: '1rem', textAlign: 'center' }}
                color="text.secondary"
              >
                No competitors match
              </Typography>
            )}
            {filteredWinners &&
              filteredWinners.map((winner) => {
                return (
                  <List
                    key={winner.user}
                    sx={{
                      width: '100%',
                      maxWidth: 360,
                      bgcolor: 'background.paper',
                    }}
                    data-testid="individual_user"
                  >
                    <ListItem>
                      <ListItemAvatar>
                        <Avatar
                          sx={{
                            backgroundColor: 'white',
                          }}
                          aria-label="image of a flag"
                        >
                          {winner.flag}
                        </Avatar>
                      </ListItemAvatar>
                      <Link to={`/winner/${winner.user}`}>{winner.user}</Link>
                    </ListItem>
                  </List>
                );
              })}
          </Card>
        </Container>
      )}
      {!isLoading && hasError && <ErrorMessage />}
      {isLoading && !hasError && (
        <>
          <Skeleton
            variant="rectangular"
            width={400}
            height={32}
            sx={{
              marginLeft: 'auto',
              marginRight: 'auto',
              marginTop: '1em',
              marginBottom: '1em',
            }}
          />

          <Skeleton
            variant="rectangular"
            width={400}
            height={250}
            sx={{ marginLeft: 'auto', marginRight: 'auto', marginTop: '1rem' }}
          />
        </>
      )}
    </>
  );
}

export default Names;
