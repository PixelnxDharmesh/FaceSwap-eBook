import API from "./checkauth.js";

const middlewareModule = {};

middlewareModule.checkAuth = (req, res, next) => {
  try {
    if( !req.headers || !req.headers.authorization) {
      res.status(500).json({
        status: 'error',
        message: 'Invalid request',
        errorCode: 'InvalidToken'
      });
      return;
    }

    let token = req.headers.authorization;
    if (token.includes("Bearer ")) {
      token = token.replace("Bearer ", "");
    }
    API.getUserByJwt(token)
      .then((user) => {
        if( !user ) {
          res.json({
            status: 'error',
            message: 'We couldn\'t identify you as a valid user. (invalid jwt token)'
          });
        }

        req.vsuser = user;
		next();
      })
      .catch((error) => {
        res.status(500).json({
          status: 'error',
          message: error.message,
          errorCode: 'InvalidToken'
        });
      });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message,
      errorCode: 'InvalidToken'
    });
  }
}


export default middlewareModule;