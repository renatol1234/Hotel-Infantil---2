const ADMIN_IDS = ['xkyd0uiJXeNpwknN5KrhfdnhpSu2', 'FzviXPBgXLRGEfIzHewKvE4A5Ne2'];

exports.login = (req, res) => {
    const { adminId } = req.body;
    
    if (ADMIN_IDS.includes(adminId)) {
        // Se o ID estiver na lista, cria o cookie de autorização
        res.cookie('admin_auth', 'autorizado', { httpOnly: true, maxAge: 2 * 60 * 60 * 1000 });
        res.json({ success: true, message: 'Acesso liberado.' });
    } else {
        res.status(401).json({ success: false, message: 'Acesso Negado. ID de Administrador inválido.' });
    }
};

exports.logout = (req, res) => {
    res.clearCookie('admin_auth');
    res.redirect('/');
};

// Middleware para proteger as rotas
exports.verificarLogin = (req, res, next) => {
    if (req.cookies.admin_auth === 'autorizado') {
        next();
    } else {
        res.redirect('/');
    }
};