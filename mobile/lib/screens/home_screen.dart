import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';

import '../models/models.dart';
import '../state/auth_state.dart';
import '../theme/family_grid_theme.dart';
import '../widgets/fg_widgets.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  final _memberNameCtrl = TextEditingController();
  final _relationshipCtrl = TextEditingController();
  final _noteCtrl = TextEditingController();

  List<FamilyMember> _members = [];
  List<NoteItem> _notes = [];
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _loadData();
  }

  @override
  void dispose() {
    _memberNameCtrl.dispose();
    _relationshipCtrl.dispose();
    _noteCtrl.dispose();
    super.dispose();
  }

  Future<void> _loadData() async {
    final auth = context.read<AuthState>();
    final user = auth.user;
    if (user == null) return;
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final results = await Future.wait([
        auth.api.listFamilyMembers(user.id),
        auth.api.listNotes(user.id),
      ]);
      setState(() {
        _members = results[0] as List<FamilyMember>;
        _notes = results[1] as List<NoteItem>;
      });
    } catch (e) {
      setState(() => _error = e.toString());
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _addMember() async {
    final auth = context.read<AuthState>();
    final user = auth.user;
    if (user == null) return;
    if (_memberNameCtrl.text.trim().isEmpty || _relationshipCtrl.text.trim().isEmpty) return;
    try {
      await auth.api.createFamilyMember(
        userId: user.id,
        fullName: _memberNameCtrl.text.trim(),
        relationship: _relationshipCtrl.text.trim(),
      );
      _memberNameCtrl.clear();
      _relationshipCtrl.clear();
      await _loadData();
    } catch (e) {
      setState(() => _error = e.toString());
    }
  }

  Future<void> _addNote() async {
    final auth = context.read<AuthState>();
    final user = auth.user;
    if (user == null || _noteCtrl.text.trim().isEmpty) return;
    try {
      await auth.api.createNote(userId: user.id, content: _noteCtrl.text.trim());
      _noteCtrl.clear();
      await _loadData();
    } catch (e) {
      setState(() => _error = e.toString());
    }
  }

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthState>();
    final user = auth.user;

    return Scaffold(
      appBar: AppBar(
        title: const Text('FamilyGrid'),
        actions: [
          IconButton(
            tooltip: 'Logout',
            icon: const Icon(Icons.logout, color: FgColors.mint),
            onPressed: () async {
              await auth.logout();
              if (context.mounted) Navigator.of(context).pushReplacementNamed('/auth');
            },
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: _loadData,
        child: ListView(
          padding: const EdgeInsets.all(20),
          children: [
            FgCard(
              color: FgColors.deepNavy,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Hello, ${user?.fullName ?? 'Family'}',
                    style: GoogleFonts.inter(
                      color: FgColors.cream,
                      fontSize: 24,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                  const SizedBox(height: 6),
                  Text(
                    user?.email ?? '',
                    style: GoogleFonts.inter(color: FgColors.mint, fontSize: 14),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            if (_error != null) ...[
              FgBanner(message: _error!, isError: true),
              const SizedBox(height: 16),
            ],
            FgCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Family Members', style: GoogleFonts.inter(fontSize: 18, fontWeight: FontWeight.w700)),
                  const SizedBox(height: 12),
                  if (_loading)
                    const CircularProgressIndicator(color: FgColors.teal)
                  else if (_members.isEmpty)
                    const Text('No family members yet.')
                  else
                    for (final m in _members)
                      Padding(
                        padding: const EdgeInsets.only(bottom: 8),
                        child: Text('• ${m.fullName} (${m.relationship})'),
                      ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: _memberNameCtrl,
                    decoration: const InputDecoration(labelText: 'Member full name'),
                  ),
                  const SizedBox(height: 8),
                  TextField(
                    controller: _relationshipCtrl,
                    decoration: const InputDecoration(labelText: 'Relationship'),
                  ),
                  const SizedBox(height: 12),
                  FgButton(label: 'Add Member', icon: Icons.add, onPressed: _addMember),
                ],
              ),
            ),
            const SizedBox(height: 16),
            FgCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Family Notes', style: GoogleFonts.inter(fontSize: 18, fontWeight: FontWeight.w700)),
                  const SizedBox(height: 12),
                  if (!_loading && _notes.isEmpty) const Text('No notes yet.'),
                  for (final n in _notes)
                    Padding(
                      padding: const EdgeInsets.only(bottom: 8),
                      child: Text('• ${n.content}'),
                    ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: _noteCtrl,
                    decoration: const InputDecoration(labelText: 'Write a note'),
                  ),
                  const SizedBox(height: 12),
                  FgButton(
                    label: 'Post Note',
                    icon: Icons.send,
                    backgroundColor: FgColors.coral,
                    foregroundColor: FgColors.deepNavy,
                    onPressed: _addNote,
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
