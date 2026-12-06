const corsOptions = {
    origin: process.env.ORIGIN?.split(","),
    credentials: true,
};
module.export = corsOptions